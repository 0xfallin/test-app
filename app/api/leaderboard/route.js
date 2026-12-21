import { query } from '../../../lib/db.js';
import { handle, json, requireUser } from '../../../lib/http.js';
import { getSettings } from '../../../lib/finance.js';
import { publicSettings } from '../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const [team, earners, settings] = await Promise.all([
      query(
        `SELECT u.username, u.referral_code, u.avatar_key, COUNT(r.id)::int AS invites
         FROM users u JOIN users r ON r.referred_by = u.id
         WHERE u.role = 'member' GROUP BY u.id, u.username, u.referral_code, u.avatar_key
         ORDER BY invites DESC, u.id ASC LIMIT 20`
      ),
      query(
        `SELECT u.username, u.avatar_key, COALESCE(SUM(l.amount), 0)::numeric AS earned
         FROM users u JOIN ledger l ON l.user_id = u.id AND l.kind = 'earning'
         WHERE u.role = 'member' GROUP BY u.id, u.username, u.avatar_key
         ORDER BY earned DESC LIMIT 20`
      ),
      getSettings(),
    ]);
    return json({
      team: team.map((r, i) => ({ rank: i + 1, username: r.username, avatar_key: r.avatar_key, invites: Number(r.invites) })),
      earners: earners.map((r, i) => ({ rank: i + 1, username: r.username, avatar_key: r.avatar_key, earned: Number(r.earned) })),
      settings: publicSettings(settings),
    });
  });
}
