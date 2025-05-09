import { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import * as auth from '@/constant/auth';

export interface Authentication {
  tokenValue: string;
  issuedAt: string; // ISO 8601 date string
  expiresAt: string; // ISO 8601 date string
  headers: JwtHeaders;
  claims: JwtClaims;
  subject: string;
  id: string;
  notBefore: string | null;
  issuer: string;
  audience: string | null;
}

export interface JwtHeaders {
  alg: string; // Algorithm used for signing, e.g., "RS256"
  kid: string; // Key ID
}

export interface JwtClaims {
  sub: string; // Subject
  credentialsNonExpired: boolean;
  iss: string; // Issuer
  userId: string; // User ID
  enabled: boolean;
  authorities: JwtAuthority[]; // List of authorities
  password: string; // Encrypted password
  administrator: boolean;
  accountNonExpired: boolean;
  exp: string; // Expiration time (ISO 8601 date string)
  iat: string; // Issued at (ISO 8601 date string)
  jti: string; // JWT ID
  accountNonLocked: boolean;
  username: string; // Username
}

export interface JwtAuthority {
  roleId: string; // Role ID
  roleCode: string; // Role code
  roleName: string; // Role name
  authority: string; // Authority code
}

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

const validateAuthentication = (request: NextRequest) => {
  const authenticationValue = request.cookies.get(auth.Authentication)?.value;
  if (authenticationValue === undefined) {
    return false;
  }
  const authentication: Authentication = JSON.parse(authenticationValue);
  // test whether expired
  try {
    const expiresAt = new Date(authentication.expiresAt);
    const now = new Date();
    if (expiresAt.getTime() < now.getTime()) {
      return false;
    }
  } catch (err) {
    return false;
  }
  return true;
};

export const config = {
  matcher: '/:path*',
};
