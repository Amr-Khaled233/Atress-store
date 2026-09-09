import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/** True when a database connection string is configured. */
export const hasDatabase = Boolean(process.env.DATABASE_URL);

/**
 * Runs a database query and falls back to `fallback` when the database is not
 * reachable/configured. Keeps the storefront renderable before the first
 * `prisma db push` (and during a Vercel build with no DB attached yet).
 */
export async function safeQuery<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDatabase) return fallback;
  try {
    return await query();
  } catch (error) {
    console.error('[db] query failed:', error instanceof Error ? error.message : error);
    return fallback;
  }
}
