import { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { validateAuthentication } from './lib/utils';

const ignore = ['/login', '/api', '/backend'];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const validate = validateAuthentication(request);
  if (!validate) {
    const currentUrl = new URL(request.url);
    if (currentUrl.pathname === '/login') {
      return NextResponse.next();
    }

    if (ignore.some((pattern) => match(pattern, pathname))) {
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (pathname === '/login') {
    return NextResponse.redirect(new URL('/agent', request.url));
  }

  return NextResponse.next();
}

const match = (pattern: string, pathname: string): boolean => {
  return pathname.startsWith(pattern);
};

export const config = {
  matcher: '/:path*',
};
