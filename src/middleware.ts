import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import * as auth from '@/constant/auth';

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (
    !pathname.startsWith('/login') &&
    request.cookies.get(auth.Authentication) === undefined
  ) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
