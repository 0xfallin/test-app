import { handle, json, requireUser } from '../../../lib/http.js';
import { listPositions, freshUser } from '../../../lib/app-data.js';
import { settleUser } from '../../../lib/finance.js';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const fresh = await freshUser(user.id);
    const positions = await listPositions(user.id);
    return json({ positions, balance: Number(fresh.balance) });
  });
}
