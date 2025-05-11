export default interface Authentication {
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
