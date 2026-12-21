import { handle, json, readJson, requireUser } from '../../../../lib/http.js';
import { createDeposit, settleUser } from '../../../../lib/finance.js';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const body = await readJson(req);
    const deposit = await createDeposit(user.id, {
      amount: body.amount,
      channel: body.channel,
    });
    return json({ ok: true, deposit });
  });
}
