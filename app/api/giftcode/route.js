import { query } from '../../../lib/db.js';
import { handle, json, readJson, requireUser } from '../../../lib/http.js';
import { redeemGiftCode, settleUser } from '../../../lib/finance.js';
import { freshUser } from '../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

async function history(userId) {
  const rows = await query(
    `SELECT r.id, r.amount, r.created_at, g.code, g.note
     FROM gift_code_redemptions r JOIN gift_codes g ON g.id = r.gift_code_id
     WHERE r.user_id = $1 ORDER BY r.created_at DESC LIMIT 30`,
    [userId]
  );
  return rows.map((r) => ({ id: Number(r.id), amount: Number(r.amount), created_at: r.created_at, code: r.code, note: r.note }));
}

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const fresh = await freshUser(user.id);
    return json({ balance: Number(fresh.balance), history: await history(user.id) });
  });
}

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const body = await readJson(req);
    const result = await redeemGiftCode(user.id, body.code);
    return json({ ok: true, ...result, history: await history(user.id) });
  });
}
