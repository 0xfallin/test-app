import { handle, json, err, readJson, requireUser } from '../../../../lib/http.js';
import { buyRobot, settleUser } from '../../../../lib/finance.js';
import { listPositions, freshUser } from '../../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const body = await readJson(req);
    if (!body.planId && !body.kind) return err('Choose a robot first.', 400);
    // planId may be a plan id (b1) or a kind (sprout)
    let planId = body.planId;
    if (!planId && body.kind) {
      const { query } = await import('../../../../lib/db.js');
      const rows = await query('SELECT id FROM plans WHERE kind = $1', [body.kind]);
      planId = rows[0]?.id;
    }
    const result = await buyRobot(user.id, planId, body.amount);
    const fresh = await freshUser(user.id);
    return json({
      ok: true,
      position: result.position,
      plan: result.plan,
      bonus: result.bonus,
      balance: Number(fresh.balance),
      positions: await listPositions(user.id),
    });
  });
}
