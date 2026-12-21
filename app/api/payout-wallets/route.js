import { handle, json, readJson, requireUser } from '../../../lib/http.js';
import { payoutWalletList, savePayoutWallet, removePayoutWallet } from '../../../lib/finance.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    return json({ wallets: await payoutWalletList(user.id) });
  });
}

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const body = await readJson(req);
    const wallets = await savePayoutWallet(user.id, {
      kind: body.kind, channel: body.channel, bank: body.bank,
      account_number: body.account_number, account_name: body.account_name,
    });
    return json({ ok: true, wallets });
  });
}

export async function DELETE(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const { searchParams } = new URL(req.url);
    const kind = searchParams.get('kind') || '';
    const wallets = await removePayoutWallet(user.id, kind);
    return json({ ok: true, wallets });
  });
}
