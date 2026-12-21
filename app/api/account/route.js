import { query, one } from '../../../lib/db.js';
import { handle, json, readJson, requireUser } from '../../../lib/http.js';
import { getSettings } from '../../../lib/finance.js';
import { freshUser, publicSettings } from '../../../lib/app-data.js';
import { sanitizeUser } from '../../../lib/format.js';

export const dynamic = 'force-dynamic';

async function snapshot(userId) {
  const fresh = await freshUser(userId);
  const settings = await getSettings();
  return {
    user: sanitizeUser(fresh),
    settings: publicSettings(settings),
    balance: Number(fresh.balance),
    security: {
      verified_phone: true,
      password_changed: !fresh.must_change_password,
      email_added: !!fresh.email,
      email_verified: !!fresh.email_verified,
    },
  };
}

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    return json(await snapshot(user.id));
  });
}

export async function PATCH(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const body = await readJson(req);
    const action = body.action || 'profile';

    if (action === 'profile') {
      const name = String(body.full_name ?? '').trim().replace(/\s+/g, ' ').slice(0, 80);
      const avatar = String(body.avatar_key || 'nova');
      const allowedAvatars = ['sprout', 'radar', 'zippy', 'forge', 'volt', 'nova', 'titan', 'admiral'];
      if (name.length > 0 && name.length < 2) return json({ error: 'Enter your full name.' }, 400);
      await query(
        'UPDATE users SET full_name = $1, avatar_key = $2 WHERE id = $3',
        [name, allowedAvatars.includes(avatar) ? avatar : 'nova', user.id]
      );
      return json({ ok: true, ...(await snapshot(user.id)) });
    }

    if (action === 'preferences') {
      const theme = body.theme === 'dark' ? 'dark' : 'light';
      await query('UPDATE users SET language = $1, theme = $2 WHERE id = $3', ['en', theme, user.id]);
      return json({ ok: true, ...(await snapshot(user.id)) });
    }

    if (action === 'update_email') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
        return json({ error: 'Enter a valid email address.' }, 400);
      }
      const clash = await one('SELECT id FROM users WHERE LOWER(email) = $1 AND id <> $2', [email, user.id]);
      if (clash) return json({ error: 'That email is already in use.' }, 409);
      const changed = String(body.email || '').trim().toLowerCase() !== String(user.email || '').toLowerCase();
      await query('UPDATE users SET email = $1, email_verified = $2 WHERE id = $3', [email, changed ? false : !!user.email_verified, user.id]);
      return json({ ok: true, ...(await snapshot(user.id)) });
    }

    if (action === 'verify_email') {
      if (!user.email) return json({ error: 'Add an email first.' }, 400);
      await query('UPDATE users SET email_verified = TRUE WHERE id = $1', [user.id]);
      return json({ ok: true, verified: true, ...(await snapshot(user.id)) });
    }

    return json({ error: 'Unknown action.' }, 400);
  });
}
