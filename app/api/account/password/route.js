import { one, query } from '../../../../lib/db.js';
import { hashPassword, verifyPassword } from '../../../../lib/password.js';
import { handle, json, readJson, requireUser } from '../../../../lib/http.js';
import { passwordProblem } from '../../../../lib/validation.js';
import { audit } from '../../../../lib/auth.js';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const body = await readJson(req);
    const current = String(body.current_password ?? body.currentPassword ?? body.current ?? '');
    const next = String(body.new_password ?? body.newPassword ?? body.next ?? '');
    const confirm = String(body.confirm_password ?? body.confirmPassword ?? body.confirm ?? next);
    const fresh = await one('SELECT * FROM users WHERE id = $1', [user.id]);
    if (!fresh || !verifyPassword(current, fresh.password_hash)) {
      return json({ error: 'Current password is incorrect.' }, 400);
    }
    if (next !== confirm) return json({ error: "The two passwords don't match." }, 400);
    if (next === current) return json({ error: 'Choose a password different from your current one.' }, 400);
    const problem = passwordProblem(next);
    if (problem) return json({ error: problem }, 400);
    const hash = hashPassword(next);
    await query('UPDATE users SET password_hash = $1, must_change_password = FALSE WHERE id = $2', [hash, user.id]);
    await audit(fresh, 'password_changed', fresh.username);
    return json({ ok: true, role: fresh.role, must_change_password: false });
  });
}
