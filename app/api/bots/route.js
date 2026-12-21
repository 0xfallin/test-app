import { handle, json, requireUser } from '../../../lib/http.js';
import { listPlans, listPositions, freshUser } from '../../../lib/app-data.js';
import { getSettings, settleUser } from '../../../lib/finance.js';
import { publicSettings } from '../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const [plans, settings, fresh, positions] = await Promise.all([listPlans(), getSettings(), freshUser(user.id), listPositions(user.id)]);
    return json({
      plans,
      balance: Number(fresh.balance),
      active_count: positions.filter((p) => !p.is_complete).length,
      settings: publicSettings(settings),
    });
  });
}
