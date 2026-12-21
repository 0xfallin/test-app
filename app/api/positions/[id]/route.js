import { handle, json, err, requireUser } from '../../../../lib/http.js';
import { settleUser } from '../../../../lib/finance.js';
import { getPosition } from '../../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const { id } = await params;
    const posId = Number(id);
    if (!Number.isInteger(posId) || posId <= 0) return err('Robot not found.', 404);
    const url = new URL(req.url);
    const offset = Math.max(0, Number.parseInt(url.searchParams.get('offset') || '0', 10) || 0);
    const limit = Math.max(1, Math.min(50, Number.parseInt(url.searchParams.get('limit') || '20', 10) || 20));
    await settleUser(user.id);
    const position = await getPosition(user.id, posId, { offset, limit });
    if (!position) return err('Robot not found.', 404);
    const { earnings, count, ...pos } = position;
    return json({ position: pos, earnings, count, offset, limit });
  });
}
