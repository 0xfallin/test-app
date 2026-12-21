import { query, one } from '../../../../lib/db.js';
import { hashPassword, randomCode } from '../../../../lib/password.js';
import { handle, json, readJson, requireAdmin } from '../../../../lib/http.js';
import { audit } from '../../../../lib/auth.js';
import { AppError, getSettings, updateSettings, notify, creditDeposit, processWithdrawal } from '../../../../lib/finance.js';
import { round2 } from '../../../../lib/catalog.js';

export const dynamic = 'force-dynamic';

const SETTING_KEYS = [
  'min_deposit', 'max_deposit', 'min_withdraw', 'max_withdraw', 'withdraw_fee_pct', 'withdraw_fee_flat',
  'referral_pct_l1', 'referral_pct_l2', 'referral_pct_l3', 'welcome_bonus', 'payout_maintenance',
  'withdraw_locked_all', 'auto_approve_limit', 'support_auto', 'checkin_rewards', 'capsule_prizes',
  'announcement', 'team_goals',
];

function num(v, name, { min = 0, max = 1000000, integer = false } = {}) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) {
    throw new AppError(`${name} is not valid.`, 400);
  }
  return n;
}

function sanitizeSettingsPatch(raw = {}) {
  const p = {};
  for (const key of SETTING_KEYS) {
    if (!(key in raw)) continue;
    const v = raw[key];
    if (['min_deposit', 'max_deposit', 'min_withdraw', 'max_withdraw'].includes(key)) p[key] = num(v, key, { min: 1, max: 10000000 });
    else if (['withdraw_fee_pct', 'referral_pct_l1', 'referral_pct_l2', 'referral_pct_l3'].includes(key)) p[key] = num(v, key, { min: 0, max: 100 });
    else if (['withdraw_fee_flat', 'welcome_bonus', 'auto_approve_limit'].includes(key)) p[key] = num(v, key, { min: 0, max: 1000000 });
    else if (['payout_maintenance', 'withdraw_locked_all', 'support_auto'].includes(key)) p[key] = !!v;
    else if (key === 'checkin_rewards') {
      if (!Array.isArray(v) || !v.length || v.length > 60) throw new AppError('Check-in rewards must be a non-empty list.', 400);
      p[key] = v.map((x) => num(x, 'Check-in reward', { min: 0, max: 10000 }));
    } else if (key === 'capsule_prizes') {
      if (!Array.isArray(v) || !v.length) throw new AppError('Capsule prizes must be a non-empty list.', 400);
      p[key] = v.map((x) => ({
        label: String(x.label || `₱${Number(x.amount) || 0}`).trim().slice(0, 20),
        amount: num(x.amount, 'Capsule prize amount', { min: 0, max: 100000 }),
        weight: num(x.weight, 'Capsule prize weight', { min: 0.01, max: 100000 }),
      }));
    } else if (key === 'announcement') {
      p[key] = { enabled: !!v?.enabled, text: String(v?.text || '').trim().slice(0, 300) };
    } else if (key === 'team_goals') {
      p[key] = {
        enabled: !!v?.enabled,
        tiers: Array.isArray(v?.tiers) ? v.tiers.map((t, i) => ({
          tier: Number(t.tier || i + 1), target: num(t.target, 'Team goal target', { min: 1 }), reward: num(t.reward, 'Team goal reward', { min: 0 }),
        })) : [],
      };
    }
  }
  return p;
}

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireAdmin();
    if (res) return res;
    const body = await readJson(req);
    const action = String(body.action || '');
    const actor = user;

    if (action === 'member.update') {
      const id = Number(body.userId);
      const target = await one('SELECT * FROM users WHERE id = $1', [id]);
      if (!target) throw new AppError('Member not found.', 404);
      const role = ['admin', 'csr', 'member'].includes(body.role) ? body.role : target.role;
      if (id === actor.id && role !== 'admin' && actor.role === 'admin') throw new AppError('You cannot remove your own admin access.', 400);
      const fullName = String(body.full_name ?? target.full_name ?? '').trim().slice(0, 80);
      const emailRaw = body.email === undefined ? (target.email || '') : String(body.email || '').trim().toLowerCase();
      if (emailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) throw new AppError('Enter a valid email address.', 400);
      const email = emailRaw || null;
      if (email) {
        const clash = await one('SELECT id FROM users WHERE LOWER(email) = $1 AND id <> $2', [email, id]);
        if (clash) throw new AppError('That email is already in use.', 409);
      }
      const locked = body.withdraw_locked === undefined ? !!target.withdraw_locked : !!body.withdraw_locked;
      const lockReason = locked ? String(body.lock_reason ?? target.lock_reason ?? '').trim().slice(0, 160) : '';
      const mustChange = body.must_change_password === undefined ? !!target.must_change_password : !!body.must_change_password;
      const emailVerified = body.email_verified === undefined ? !!target.email_verified : !!body.email_verified;
      const [updated] = await query(
        `UPDATE users SET full_name=$1, email=$2, email_verified=$3, role=$4, withdraw_locked=$5, lock_reason=$6, must_change_password=$7 WHERE id=$8 RETURNING *`,
        [fullName, email, emailVerified, role, locked, lockReason || null, mustChange, id]
      );
      await audit(actor, 'member.update', target.username, { role, withdraw_locked: locked, email });
      return json({ ok: true, member: { id: Number(updated.id), username: updated.username, role: updated.role } });
    }

    if (action === 'member.adjust') {
      const id = Number(body.userId);
      const amount = round2(Number(body.amount));
      const note = String(body.note || '').trim().slice(0, 200);
      if (!Number.isFinite(amount) || amount === 0) throw new AppError('Enter a non-zero adjustment amount.', 400);
      if (!note) throw new AppError('Add a short note for the adjustment.', 400);
      const target = await one('SELECT * FROM users WHERE id = $1', [id]);
      if (!target) throw new AppError('Member not found.', 404);
      const [updated] = await query('UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING balance', [amount, id]);
      if (Number(updated.balance) < 0) {
        await query('UPDATE users SET balance = balance - $1 WHERE id = $2', [amount, id]);
        throw new AppError('Adjustment would make the wallet negative.', 400);
      }
      await query(
        `INSERT INTO ledger (user_id, kind, amount, balance_after, note, ref) VALUES ($1,'adjust',$2,$3,$4,$5)`,
        [id, amount, Number(updated.balance), note, actor.username]
      );
      await notify(id, 'announcement', amount > 0 ? 'Wallet credit' : 'Wallet adjustment', `${amount > 0 ? '+' : '-'}₱${Math.abs(amount).toFixed(2)} — ${note}`);
      await audit(actor, 'member.adjust', target.username, { amount, note });
      return json({ ok: true, balance: Number(updated.balance) });
    }

    if (action === 'member.reset_password') {
      const id = Number(body.userId);
      const target = await one('SELECT * FROM users WHERE id = $1', [id]);
      if (!target) throw new AppError('Member not found.', 404);
      const temp = String(body.temp_password || 'Temp@12345');
      const hash = hashPassword(temp);
      await query('UPDATE users SET password_hash = $1, must_change_password = TRUE WHERE id = $2', [hash, id]);
      await notify(id, 'announcement', 'Password reset by support', 'Sign in with your temporary password, then choose a new one.');
      await audit(actor, 'member.reset_password', target.username);
      return json({ ok: true, temp_password: temp });
    }

    if (action === 'deposit.credit') {
      const orderId = String(body.orderId || body.order_id || '');
      const result = await creditDeposit(orderId);
      await audit(actor, 'deposit.credit', orderId, { amount: Number(result.deposit?.amount || 0) });
      return json({ ok: true, result: { positionId: result.positionId, purchaseError: result.purchaseError } });
    }

    if (action === 'withdrawal.process') {
      const id = Number(body.id);
      const result = await processWithdrawal(id, body.decision || body.decisionAction || body.status, body.note || '', actor);
      await audit(actor, `withdrawal.${body.decision || body.decisionAction || body.status}`, `#${id}`, { note: body.note || '' });
      return json({ ok: true, withdrawalId: Number(result.withdrawal.id), status: result.withdrawal.status });
    }

    if (action === 'giftcode.create') {
      const amount = num(body.amount, 'Amount', { min: 0.01, max: 100000 });
      const maxUses = num(body.max_uses ?? 1, 'Max uses', { min: 1, max: 1000000, integer: true });
      let code = String(body.code || '').trim().toUpperCase();
      if (!code) code = 'ETX' + randomCode(6);
      if (!/^[A-Z0-9_-]{3,24}$/.test(code)) throw new AppError('Use 3–24 letters or numbers for the code.', 400);
      const exists = await one('SELECT id FROM gift_codes WHERE code = $1', [code]);
      if (exists) throw new AppError('That gift code already exists.', 409);
      let expiresAt = null;
      if (body.expires_at) {
        const dt = new Date(body.expires_at);
        if (Number.isNaN(dt.getTime())) throw new AppError('Expiry date is not valid.', 400);
        expiresAt = dt.toISOString();
      }
      const [row] = await query(
        `INSERT INTO gift_codes (code, amount, max_uses, expires_at, note, active) VALUES ($1,$2,$3,$4,$5,TRUE) RETURNING *`,
        [code, amount, maxUses, expiresAt, String(body.note || '').trim().slice(0, 120) || null]
      );
      await audit(actor, 'giftcode.create', code, { amount, max_uses: maxUses });
      return json({ ok: true, giftCode: { ...row, id: Number(row.id), amount: Number(row.amount), max_uses: Number(row.max_uses), redeemed_count: Number(row.redeemed_count) } });
    }

    if (action === 'giftcode.toggle') {
      const id = Number(body.id);
      const [row] = await query('UPDATE gift_codes SET active = NOT active WHERE id = $1 RETURNING *', [id]);
      if (!row) throw new AppError('Gift code not found.', 404);
      await audit(actor, 'giftcode.toggle', row.code, { active: row.active });
      return json({ ok: true, active: !!row.active });
    }

    if (action === 'giftcode.delete') {
      const id = Number(body.id);
      const row = await one('SELECT * FROM gift_codes WHERE id = $1', [id]);
      if (!row) throw new AppError('Gift code not found.', 404);
      await query('DELETE FROM gift_codes WHERE id = $1', [id]);
      await audit(actor, 'giftcode.delete', row.code);
      return json({ ok: true });
    }

    if (action === 'settings.save') {
      const current = await getSettings();
      const patch = sanitizeSettingsPatch(body.patch || body.settings || {});
      const next = { ...current, ...patch };
      if (Number(next.min_deposit) > Number(next.max_deposit)) throw new AppError('Min top-up cannot be higher than max top-up.', 400);
      if (Number(next.min_withdraw) > Number(next.max_withdraw)) throw new AppError('Min withdrawal cannot be higher than max withdrawal.', 400);
      await updateSettings(patch);
      await audit(actor, 'settings.save', 'site_config', { keys: Object.keys(patch) });
      return json({ ok: true, settings: next, changed: Object.keys(patch) });
    }

    if (action === 'support.reply') {
      const userId = Number(body.userId);
      const text = String(body.body || '').trim().slice(0, 2000);
      if (!text) throw new AppError('Write a reply first.', 400);
      const target = await one('SELECT id, username FROM users WHERE id = $1', [userId]);
      if (!target) throw new AppError('Member not found.', 404);
      let thread = await one('SELECT * FROM support_threads WHERE user_id = $1', [userId]);
      if (!thread) {
        const [row] = await query('INSERT INTO support_threads (user_id, status, member_unread, admin_unread) VALUES ($1, $2, 1, 0) RETURNING *', [userId, 'open']);
        thread = row;
      } else {
        await query("UPDATE support_threads SET status = 'open', member_unread = member_unread + 1, admin_unread = 0, last_message_at = NOW() WHERE id = $1", [thread.id]);
      }
      await query('INSERT INTO support_messages (thread_id, sender, body) VALUES ($1, $2, $3)', [thread.id, 'support', text]);
      await notify(userId, 'info', 'Support replied', text.slice(0, 140));
      await audit(actor, 'support.reply', target.username);
      return json({ ok: true });
    }

    if (action === 'support.status') {
      const userId = Number(body.userId);
      const status = body.status === 'closed' ? 'closed' : 'open';
      const thread = await one('SELECT * FROM support_threads WHERE user_id = $1', [userId]);
      if (!thread) throw new AppError('Thread not found.', 404);
      await query('UPDATE support_threads SET status = $1, admin_unread = 0 WHERE id = $2', [status, thread.id]);
      await audit(actor, 'support.status', String(userId), { status });
      return json({ ok: true });
    }

    if (action === 'support.read') {
      await query('UPDATE support_threads SET admin_unread = 0 WHERE user_id = $1', [Number(body.userId)]);
      return json({ ok: true });
    }

    throw new AppError('Unknown admin action.', 400);
  });
}
