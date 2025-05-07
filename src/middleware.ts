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
  matcher: '/:path*',
};
