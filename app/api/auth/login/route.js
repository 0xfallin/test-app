import { one } from '../../../../lib/db.js';
import { verifyPassword } from '../../../../lib/password.js';
import { normalizeUsername, handle, json, err, readJson } from '../../../../lib/http.js';
import { createSession, setSessionCookie, audit } from '../../../../lib/auth.js';
import { sanitizeUser } from '../../../../lib/format.js';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  return handle(async () => {
    const body = await readJson(req);
    const username = normalizeUsername(body.username);
    const password = String(body.password || '');
    if (!username || !password) return err('Enter your number and password.', 400);
    const user = await one('SELECT * FROM users WHERE username = $1', [username]);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return err('Wrong username or password.', 401);
    }
    const token = await createSession(user.id);
    await setSessionCookie(token);
    await audit(user, 'login', username);
    return json({
      ok: true,
      role: user.role,
      must_change_password: !!user.must_change_password,
      user: sanitizeUser(user),
    });
  });
}
