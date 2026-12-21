import { query, one } from '../../../../lib/db.js';
import { hashPassword, randomCode } from '../../../../lib/password.js';
import { normalizeUsername, displayPhone, handle, json, err, readJson } from '../../../../lib/http.js';
import { passwordProblem } from '../../../../lib/validation.js';
import { sanitizeUser } from '../../../../lib/format.js';
import { audit } from '../../../../lib/auth.js';

export const dynamic = 'force-dynamic';

function makeReferralCode(username) {
  const tail = /^9\d{9}$/.test(username) ? username.slice(-4) : username.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 4).padEnd(4, 'X');
  return `ETX${tail}${randomCode(3)}`;
}

export async function POST(req) {
  return handle(async () => {
    const body = await readJson(req);
    const username = normalizeUsername(body.username);
    const password = String(body.password || '');
    const confirm = String(body.confirm ?? body.confirmPassword ?? body.password2 ?? password);
    const refRaw = String(body.referralCode || body.ref || '').trim().toUpperCase();

    if (!username) return err('Enter your 10-digit mobile number, like 9171234567.', 400);
    if (password !== confirm) return err("The two passwords don't match.", 400);
    const problem = passwordProblem(password);
    if (problem) return err(problem, 400);

    let referral = null;
    if (refRaw) {
      referral = await one('SELECT id, username FROM users WHERE UPPER(referral_code) = $1', [refRaw]);
      if (!referral) return err('That invitation code was not found. Check the code or leave it blank.', 400, { code: 'bad_ref' });
    }

    const existing = await one('SELECT id FROM users WHERE username = $1', [username]);
    if (existing) return err('An account with that number already exists. Try logging in.', 409, { code: 'exists' });

    const hash = hashPassword(password);
    let code = makeReferralCode(username);
    for (let i = 0; i < 5; i++) {
      const clash = await one('SELECT id FROM users WHERE referral_code = $1', [code]);
      if (!clash) break;
      code = makeReferralCode(username);
    }

    let created;
    try {
      const [row] = await query(
        `INSERT INTO users (username, password_hash, role, full_name, referral_code, referred_by, avatar_key)
         VALUES ($1, $2, 'member', $3, $4, $5, 'nova') RETURNING *`,
        [username, hash, '', code, referral ? referral.id : null]
      );
      created = row;
    } catch (e) {
      if (String(e?.message || '').includes('duplicate') || String(e?.code) === '23505') {
        return err('An account with that number already exists. Try logging in.', 409, { code: 'exists' });
      }
      throw e;
    }

    await audit(created, 'signup', displayPhone(username), referral ? { referred_by: referral.username } : null);
    return json({ ok: true, user: sanitizeUser(created) }, 201);
  });
}
