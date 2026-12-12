import { NextResponse, type NextRequest } from 'next/server';

const AUTH_COOKIE = 'kinolux_token';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasToken = Boolean(request.cookies.get(AUTH_COOKIE)?.value);
  const isProtectedAdmin = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const isProtectedUser = pathname.startsWith('/profile');

  switch (true) {
    case isProtectedAdmin && !hasToken:
      return NextResponse.redirect(new URL('/admin/login', request.url));
    case isProtectedUser && !hasToken:
      return NextResponse.redirect(new URL('/login', request.url));
    default:
      return NextResponse.next();
  }
}

export const config = {
  matcher: ['/admin/:path*', '/profile/:path*']
};
