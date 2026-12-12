import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { D1Database } from '@cloudflare/workers-types';

export type Bindings = {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_PASSWORD_HASH: string;
  ADMIN_SESSION_SECRET: string;
};

const auth = new Hono<{ Bindings: Bindings }>();

const COOKIE_NAME = '__Host-vk_admin_session';
const SESSION_DURATION = 30 * 60;
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000;

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(hex.length / 2);

  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }

  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const [algorithm, iterations, salt, expectedHash] =
    storedHash.split('$');

  if (
    algorithm !== 'pbkdf2_sha256' ||
    !/^[a-f0-9]{32}$/i.test(salt ?? '') ||
    !/^[a-f0-9]{64}$/i.test(expectedHash ?? '') ||
    !Number.isInteger(Number(iterations)) ||
    Number(iterations) < 100000 ||
    Number(iterations) > 1000000
  ) {
    return false;
  }

  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: hexToBytes(salt),
      iterations: Number(iterations),
    },
    key,
    256
  );

  const actual = new Uint8Array(derivedBits);
  const expected = hexToBytes(expectedHash);

  let difference = 0;

  for (let i = 0; i < expected.length; i++) {
    difference |= actual[i] ^ expected[i];
  }

  return difference === 0;
}

async function hashToken(
  token: string,
  secret: string
): Promise<string> {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(token)
  );

  return bytesToHex(new Uint8Array(signature));
}

export async function findSession(
  env: Bindings,
  token: string
) {
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const tokenHash = await hashToken(
    token,
    env.ADMIN_SESSION_SECRET
  );

  return env.DB.prepare(
    `SELECT id, expires_at
     FROM admin_sessions
     WHERE token_hash = ?
     AND expires_at > ?`
  )
    .bind(tokenHash, Date.now())
    .first<{ id: string; expires_at: number }>();
}

auth.use('*', async (c, next) => {
  c.header('Cache-Control', 'no-store');
  c.header('X-Robots-Tag', 'noindex, nofollow, noarchive');

  if (c.req.method === 'POST') {
    const origin = c.req.header('Origin');

    if (origin && origin !== new URL(c.req.url).origin) {
      return c.json({ error: 'Invalid request origin.' }, 403);
    }
  }

  await next();
});

auth.post('/login', async (c) => {
  if (
    !c.env.ADMIN_PASSWORD_HASH ||
    !c.env.ADMIN_SESSION_SECRET
  ) {
    return c.json(
      { error: 'Authentication is not configured.' },
      503
    );
  }

  const body = await c.req
    .json<{ password?: string }>()
    .catch(() => null);

  if (
    !body ||
    typeof body.password !== 'string' ||
    body.password.length < 12 ||
    body.password.length > 256
  ) {
    return c.json({ error: 'Invalid password.' }, 400);
  }

  const identifier =
    c.req.header('CF-Connecting-IP') || 'local';

  const now = Date.now();

  // Atomically reserve a login attempt before hashing.
  const attempt = await c.env.DB.prepare(`
    INSERT INTO login_attempts
      (identifier, attempts, window_started_at, locked_until)
    VALUES (?, 1, ?, NULL)
    ON CONFLICT(identifier) DO UPDATE SET
      attempts = CASE
        WHEN window_started_at <= ? THEN 1
        ELSE attempts + 1
      END,
      window_started_at = CASE
        WHEN window_started_at <= ? THEN ?
        ELSE window_started_at
      END
    WHERE window_started_at <= ? OR attempts < ?
    RETURNING attempts
  `)
    .bind(
      identifier,
      now,
      now - LOCKOUT_DURATION,
      now - LOCKOUT_DURATION,
      now,
      now - LOCKOUT_DURATION,
      MAX_ATTEMPTS
    )
    .first<{ attempts: number }>();

  if (!attempt) {
    return c.json(
      { error: 'Too many login attempts. Try again later.' },
      429
    );
  }

  const valid = await verifyPassword(
    body.password,
    c.env.ADMIN_PASSWORD_HASH
  );

  if (!valid) {
    return c.json({ error: 'Incorrect password.' }, 401);
  }

  await c.env.DB.prepare(
    'DELETE FROM login_attempts WHERE identifier = ?'
  ).bind(identifier).run();

  await c.env.DB.prepare(
    'DELETE FROM admin_sessions WHERE expires_at <= ?'
  ).bind(now).run();

  const token = bytesToHex(
    crypto.getRandomValues(new Uint8Array(32))
  );

  const tokenHash = await hashToken(
    token,
    c.env.ADMIN_SESSION_SECRET
  );

  const sessionId = crypto.randomUUID();
  const expiresAt = now + SESSION_DURATION * 1000;

  await c.env.DB.prepare(
    `INSERT INTO admin_sessions
     (id, token_hash, expires_at, created_at)
     VALUES (?, ?, ?, ?)`
  )
    .bind(sessionId, tokenHash, expiresAt, now)
    .run();

  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
    path: '/',
    maxAge: SESSION_DURATION,
  });

  return c.json({
    id: 'ayzora-admin',
    displayName: 'AYZORA Administrator',
    role: 'admin',
    authMode: 'server-session',
    expiresAt,
  });
});

auth.get('/session', async (c) => {
  const token = getCookie(c, COOKIE_NAME);

  if (!token) {
    return c.json({ error: 'Unauthorized.' }, 401);
  }

  const session = await findSession(c.env, token);

  if (!session) {
    return c.json(
      { error: 'Invalid or expired session.' },
      401
    );
  }

  return c.json({
    id: 'ayzora-admin',
    displayName: 'AYZORA Administrator',
    role: 'admin',
    authMode: 'server-session',
    expiresAt: session.expires_at,
  });
});

auth.post('/logout', async (c) => {
  const token = getCookie(c, COOKIE_NAME);

  if (token) {
    const tokenHash = await hashToken(
      token,
      c.env.ADMIN_SESSION_SECRET
    );

    await c.env.DB.prepare(
      'DELETE FROM admin_sessions WHERE token_hash = ?'
    ).bind(tokenHash).run();
  }

  deleteCookie(c, COOKIE_NAME, {
    path: '/',
    secure: true,
    httpOnly: true,
    sameSite: 'Strict',
  });

  return c.json({ ok: true });
});

export default auth;