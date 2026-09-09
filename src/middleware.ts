import { NextResponse, type NextRequest } from 'next/server';

import { SESSION_COOKIE, verifySessionToken } from '@/lib/session';

/**
 * Gate every /admin route behind a valid session cookie.
 * `/admin/login` stays public; a signed-in visitor there is bounced to the
 * dashboard.
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isLoginRoute = pathname === '/admin/login';

  // Clears a stale cookie and redirects to the login page itself.
  if (pathname === '/admin/revoked') return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (isLoginRoute) {
    if (session) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL('/admin/login', request.url);
    const target = `${pathname}${search}`;
    if (target !== '/admin') loginUrl.searchParams.set('next', target);
    const response = NextResponse.redirect(loginUrl);
    // Clear an expired/tampered cookie so the login page starts clean.
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
