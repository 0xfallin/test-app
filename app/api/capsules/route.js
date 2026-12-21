import { handle, json, requireUser } from '../../../lib/http.js';
import { capsuleStatus, spinCapsule, settleUser } from '../../../lib/finance.js';
import { freshUser } from '../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const [status, fresh] = await Promise.all([capsuleStatus(user.id), freshUser(user.id)]);
    return json({ ...status, balance: Number(fresh.balance) });
  });
}

export async function POST() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const result = await spinCapsule(user.id);
    const status = await capsuleStatus(user.id);
    return json({ ok: true, ...result, status: { ...status, balance: result.balance } });
  });
}
