export interface JwtPayload {
  sub: string;
  email?: string;
  rol_id?: number;
  rol?: number;
  jti?: string;
  exp?: number;
}

export interface AuthenticatedUser {
  id: string;
  email?: string;
  rolId?: number;
  rol?: string;
  jti?: string;
  exp?: number;
}

export function extractBearerToken(value?: string | null): string | undefined {
  if (!value) return undefined;

  const token = value.trim().replace(/^Bearer\s+/i, "");
  return token.length > 0 ? token : undefined;
}
