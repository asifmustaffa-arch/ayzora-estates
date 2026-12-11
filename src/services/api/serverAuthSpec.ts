/**
 * Server-side authentication & authorization specification for the future
 * Hono + Cloudflare Workers + D1 backend.
 *
 * No credentials, secrets, or password hashes are stored in frontend code.
 */
export const SERVER_AUTH_POLICY = {
  /** Workers Secret name holding salted PBKDF2-SHA256 hash (`pbkdf2_sha256$<iterations>$<salt_hex>$<hash_hex>`) */
  passwordHashSecretName: 'ADMIN_PASSWORD_HASH',
  /** Workers Secret name holding HMAC-SHA256 session signing key */
  sessionSigningSecretName: 'ADMIN_SESSION_SECRET',
  /** Cookie configuration enforced by Hono backend */
  sessionCookie: {
    name: '__Host-vk_admin_session',
    httpOnly: true,
    secure: true,
    sameSite: 'Strict' as const,
    maxAgeSeconds: 30 * 60, // 30 minutes sliding/fixed expiry
  },
  /** Server-side login rate limiting policy (enforced via D1/KV/RateLimiter binding) */
  loginRateLimit: {
    maxAttempts: 5,
    windowSeconds: 15 * 60, // 15 minutes
    lockoutHttpStatus: 429,
  },
  /** Public crawlers must exclude all admin routes */
  robotsHeader: 'noindex, nofollow, noarchive',
} as const;
