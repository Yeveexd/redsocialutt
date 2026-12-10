const revokedTokens = new Map<string, number>();

const prune = (now: number) => {
  for (const [jti, expiresAt] of revokedTokens) {
    if (expiresAt <= now) revokedTokens.delete(jti);
  }
};

export function revokeToken(jti: string | undefined, exp: number | undefined) {
  if (!jti) return;

  const now = Math.floor(Date.now() / 1000);
  const expiresAt = exp ?? now + 3600;

  if (expiresAt > now) revokedTokens.set(jti, expiresAt);
  prune(now);
}

export function isTokenRevoked(jti: string | undefined) {
  if (!jti) return false;

  const now = Math.floor(Date.now() / 1000);
  const expiresAt = revokedTokens.get(jti);

  if (!expiresAt) return false;

  if (expiresAt <= now) {
    revokedTokens.delete(jti);
    return false;
  }

  return true;
}
