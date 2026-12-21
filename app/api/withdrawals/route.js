import { query, one } from '../../../lib/db.js';
import { handle, json, readJson, requireUser } from '../../../lib/http.js';
import { settleUser, requestWithdrawal, getSettings, payoutWalletList } from '../../../lib/finance.js';
import { freshUser, publicSettings } from '../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

function cleanW(d) {
  return {
    id: Number(d.id), amount: Number(d.amount), fee: Number(d.fee), net: Number(d.net), status: d.status,
    channel: d.channel, bank: d.bank, account_number: d.account_number, account_name: d.account_name,
    admin_note: d.admin_note, created_at: d.created_at, settled_at: d.settled_at,
  };
}

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const [fresh, settings, wallets, rows, pending] = await Promise.all([
      freshUser(user.id),
      getSettings(),
      payoutWalletList(user.id),
      query('SELECT * FROM withdrawals WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 80', [user.id]),
      one("SELECT id FROM withdrawals WHERE user_id = $1 AND status IN ('pending','processing') LIMIT 1", [user.id]),
    ]);
    return json({
      balance: Number(fresh.balance),
      withdraw_locked: !!fresh.withdraw_locked,
      lock_reason: fresh.lock_reason || '',
      settings: publicSettings(settings),
      wallets,
      withdrawals: rows.map(cleanW),
      has_active: !!pending,
    });
  });
}

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const body = await readJson(req);
    const result = await requestWithdrawal(user.id, { amount: body.amount, walletKind: body.walletKind || null });
    return json({ ok: true, withdrawal: cleanW(result.withdrawal), balance: result.balance });
  });
}
