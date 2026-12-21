import { one } from '../../../../lib/db.js';
import { handle, json, err, readJson, requireUser } from '../../../../lib/http.js';
import { creditDeposit, failDeposit, settleUser } from '../../../../lib/finance.js';
import { freshUser } from '../../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

function cleanDeposit(d) {
  return {
    id: Number(d.id), order_id: d.order_id, amount: Number(d.amount),
    paid_amount: d.paid_amount == null ? null : Number(d.paid_amount),
    channel: d.channel, plan_id: d.plan_id, is_topup: !!d.is_topup, status: d.status,
    processor_message: d.processor_message, position_id: d.position_id ? Number(d.position_id) : null,
    created_at: d.created_at, settled_at: d.settled_at,
  };
}

async function findOwned(userId, orderId) {
  if (!orderId) return null;
  const d = await one('SELECT * FROM deposits WHERE order_id = $1 AND user_id = $2', [String(orderId), userId]);
  return d || null;
}

export async function GET(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('order_id') || searchParams.get('order');
    const d = await findOwned(user.id, orderId);
    if (!d) return err('Payment order not found.', 404);
    return json({ deposit: cleanDeposit(d) });
  });
}

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const body = await readJson(req);
    const orderId = body.order_id || body.orderId || body.order;
    const d = await findOwned(user.id, orderId);
    if (!d) return err('Payment order not found.', 404);
    const action = String(body.action || 'confirm').toLowerCase();
    if (action === 'cancel' || action === 'fail') {
      const updated = await failDeposit(d.order_id);
      return json({ ok: true, deposit: cleanDeposit(updated || d) });
    }
    if (action !== 'confirm' && action !== 'paid' && action !== 'check') {
      return err('Unknown payment action.', 400);
    }
    if (action === 'check') {
      await settleUser(user.id);
      const fresh = await findOwned(user.id, orderId);
      return json({ ok: true, deposit: cleanDeposit(fresh) });
    }
    const result = await creditDeposit(d.order_id);
    await settleUser(user.id);
    const fresh = await freshUser(user.id);
    return json({
      ok: true,
      deposit: cleanDeposit(result.deposit),
      positionId: result.positionId ? Number(result.positionId) : null,
      purchaseError: result.purchaseError || null,
      already: !!result.already,
      balance: Number(fresh.balance),
    });
  });
}
