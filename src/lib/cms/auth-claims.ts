// Pure check, safe in proxy.ts and server code. app_metadata is only
// writable server-side, so it's safe to authorize on (user_metadata is not).
export function isAdminClaims(claims: { app_metadata?: object } | null | undefined): boolean {
  const meta = claims?.app_metadata as { role?: unknown } | undefined;
  return meta?.role === "admin";
}
