import { query } from '../../../lib/db.js';
import { handle, json, readJson, requireUser } from '../../../lib/http.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const rows = await query('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 100', [user.id]);
    const [unread] = await query('SELECT COUNT(*)::int AS n FROM notifications WHERE user_id = $1 AND read_at IS NULL', [user.id]);
    return json({
      unread: Number(unread?.n || 0),
      notifications: rows.map((n) => ({
        id: Number(n.id), kind: n.kind, title: n.title, body: n.body,
        read: !!n.read_at, read_at: n.read_at, created_at: n.created_at,
      })),
    });
  });
}

export async function PATCH(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const body = await readJson(req);
    if (Array.isArray(body.ids) && body.ids.length) {
      const ids = body.ids.map(Number).filter(Number.isFinite);
      if (ids.length) {
        const ph = ids.map((_, i) => `$${i + 2}`).join(',');
        await query(`UPDATE notifications SET read_at = COALESCE(read_at, NOW()) WHERE user_id = $1 AND id IN (${ph})`, [user.id, ...ids]);
      }
    } else {
      await query('UPDATE notifications SET read_at = COALESCE(read_at, NOW()) WHERE user_id = $1', [user.id]);
    }
    return json({ ok: true });
  });
}

export async function DELETE() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await query('DELETE FROM notifications WHERE user_id = $1 AND read_at IS NOT NULL', [user.id]);
    return json({ ok: true });
  });
}
