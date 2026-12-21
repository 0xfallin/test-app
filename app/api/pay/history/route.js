import { query } from '../../../../lib/db.js';
import { handle, json, requireUser } from '../../../../lib/http.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const rows = await query(
      `SELECT d.*, p.kind AS robot_kind, p.principal AS robot_principal
       FROM deposits d LEFT JOIN positions p ON p.id = d.position_id
       WHERE d.user_id = $1 ORDER BY d.created_at DESC, d.id DESC LIMIT 60`,
      [user.id]
    );
    return json({
      deposits: rows.map((d) => ({
        id: Number(d.id), order_id: d.order_id, amount: Number(d.amount),
        paid_amount: d.paid_amount == null ? null : Number(d.paid_amount),
        channel: d.channel, plan_id: d.plan_id, is_topup: !!d.is_topup, status: d.status,
        processor_message: d.processor_message, position_id: d.position_id ? Number(d.position_id) : null,
        robot_kind: d.robot_kind || null, created_at: d.created_at, settled_at: d.settled_at,
      })),
    });
  });
}
