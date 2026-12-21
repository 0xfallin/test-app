import { cookies } from 'next/headers';
import { query, one, withLock } from './db.js';
import { randomToken } from './password.js';
import { sanitizeUser } from './format.js';

export const SESSION_COOKIE = 'etx_session';
const SESSION_DAYS = 30;

export async function createSession(userId) {
  const token = randomToken(32);
  await query(
    `INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, NOW() + ($3 || ' days')::interval)`,
    [token, userId, String(SESSION_DAYS)]
  );
  return token;
}

export async function setSessionCookie(token, maxAgeSeconds = SESSION_DAYS * 86400) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_INSECURE !== '1',
    path: '/',
    maxAge: maxAgeSeconds,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
}

export async function getCurrentUser() {
  let token = '';
  try {
    const jar = await cookies();
    token = jar.get(SESSION_COOKIE)?.value || '';
  } catch {
    return null;
  }
  if (!token) return null;
  const row = await one(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > NOW()`,
    [token]
  );
  return row || null;
}

export async function getCurrentUserSafe() {
  try {
    const u = await getCurrentUser();
    return sanitizeUser(u);
  } catch {
    return null;
  }
}

export async function logoutSession() {
  let token = '';
  try {
    const jar = await cookies();
    token = jar.get(SESSION_COOKIE)?.value || '';
  } catch {}
  if (token) {
    await query('DELETE FROM sessions WHERE token = $1', [token]);
  }
  await clearSessionCookie();
}

export async function pruneSessions() {
  await withLock(() => query('DELETE FROM sessions WHERE expires_at < NOW()'));
}

export async function audit(actor, action, target = null, meta = null) {
  try {
    await query(
      `INSERT INTO audit_log (actor_id, actor_name, action, target, meta) VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [actor ? actor.id : null, actor ? actor.username : 'system', action, target, meta ? JSON.stringify(meta) : null]
    );
  } catch {
    // audit failures must never break the request
  }
}
