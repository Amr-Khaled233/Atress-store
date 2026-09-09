import { NextResponse } from 'next/server';

import { SESSION_COOKIE } from '@/lib/session';

/**
 * Clears a session whose admin account no longer exists.
 *
 * The dashboard layout cannot delete a cookie (Server Components may not write
 * them), and the middleware cannot check the database from the edge runtime.
 * So the layout redirects here, and this handler drops the cookie before
 * sending the visitor to the login page.
 */
export async function GET(request: Request) {
  const loginUrl = new URL('/admin/login?revoked=1', request.url);
  const response = NextResponse.redirect(loginUrl);
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
