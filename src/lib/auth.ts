import 'server-only';

import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

import { prisma } from './db';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  signSession,
  verifySessionToken,
  type SessionPayload,
} from './session';

export type { SessionPayload };
export { SESSION_COOKIE, verifySessionToken };

export function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(payload: SessionPayload) {
  const token = await signSession(payload);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token) : null;
}

/** Throws when called outside an authenticated admin request. */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error('UNAUTHORIZED');
  return session;
}

/**
 * The signed-in admin, re-read from the database.
 *
 * The session cookie is a self-contained JWT, so it stays cryptographically
 * valid until it expires even after the account behind it is deleted. Checking
 * the row here means removing an admin revokes their access on the next
 * request instead of hours later.
 */
export async function getCurrentAdmin() {
  const session = await getSession();
  if (!session) return null;

  const admin = await prisma.adminUser.findUnique({
    where: { id: session.sub },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  return admin;
}

/** Same as `getCurrentAdmin`, but throws for use inside server actions. */
export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error('UNAUTHORIZED');
  return admin;
}

/** Authenticates an admin by email + password. Returns null on bad credentials. */
export async function authenticate(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (!admin) return null;

  const ok = await verifyPassword(password, admin.password);
  if (!ok) return null;

  return { id: admin.id, email: admin.email, name: admin.name };
}

/** Number of admin accounts — used to show the first-run hint on the login page. */
export async function countAdmins() {
  try {
    return await prisma.adminUser.count();
  } catch {
    return -1; // database unreachable
  }
}
