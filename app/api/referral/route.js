import { handle, json, readJson, requireUser, baseUrl } from '../../../lib/http.js';
import { referralStats, claimTeamGoal, settleUser, getSettings } from '../../../lib/finance.js';
import { freshUser, publicSettings } from '../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const [stats, fresh, settings] = await Promise.all([
      referralStats(user.id, baseUrl(req)), freshUser(user.id), getSettings(),
    ]);
    return json({ ...stats, balance: Number(fresh.balance), settings: publicSettings(settings) });
  });
}

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const body = await readJson(req);
    if (body.action === 'claim_goal' || body.tier != null) {
      const result = await claimTeamGoal(user.id, body.tier);
      const stats = await referralStats(user.id, baseUrl(req));
      return json({ ok: true, ...result, referral: stats });
    }
    return json({ error: 'Unknown action.' }, 400);
  });
}
