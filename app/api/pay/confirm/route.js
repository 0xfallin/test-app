import { handle, json, readJson, requireUser } from '../../../../lib/http.js';
import { creditDeposit, settleUser } from '../../../../lib/finance.js';
import { one } from '../../../../lib/db.js';
import { freshUser } from '../../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const body = await readJson(req);
    const orderId = body.order_id || body.orderId || body.order;
    const dep = await one('SELECT * FROM deposits WHERE order_id = $1 AND user_id = $2', [String(orderId || ''), user.id]);
    if (!dep) return json({ error: 'Payment order not found.' }, 404);
    const result = await creditDeposit(dep.order_id);
    await settleUser(user.id);
    const fresh = await freshUser(user.id);
    return json({
      ok: true,
      deposit: {
        ...result.deposit,
        id: Number(result.deposit.id),
        amount: Number(result.deposit.amount),
        paid_amount: result.deposit.paid_amount == null ? null : Number(result.deposit.paid_amount),
        position_id: result.deposit.position_id ? Number(result.deposit.position_id) : null,
      },
      positionId: result.positionId ? Number(result.positionId) : null,
      purchaseError: result.purchaseError || null,
      balance: Number(fresh.balance),
    });
  });
}
