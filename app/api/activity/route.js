import { query } from '../../../lib/db.js';
import { handle, json, requireUser } from '../../../lib/http.js';
import { settleUser, sanitizeLedgerRow } from '../../../lib/finance.js';
import { freshUser } from '../../../lib/app-data.js';
import { ACTIVITY_CATS } from '../../../lib/format.js';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await settleUser(user.id);
    const { searchParams } = new URL(req.url);
    const cat = searchParams.get('cat') || 'all';
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const limit = Math.min(300, Math.max(1, Number(searchParams.get('limit') || 150)));
    const rows = await query('SELECT * FROM ledger WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1000', [user.id]);
    const items = await Promise.all(rows.map(sanitizeLedgerRow));
    const counts = { all: items.length };
    for (const c of ACTIVITY_CATS) {
      if (c.id === 'all') continue;
      counts[c.id] = items.filter((i) => c.kinds.includes(i.kind)).length;
    }
    const activeCat = ACTIVITY_CATS.find((c) => c.id === cat) || ACTIVITY_CATS[0];
    let filtered = activeCat.id === 'all' ? items : items.filter((i) => activeCat.kinds.includes(i.kind));
    if (q) {
      filtered = filtered.filter((i) => `${i.note || ''} ${i.kind} ${i.ref || ''}`.toLowerCase().includes(q));
    }
    const fresh = await freshUser(user.id);
    return json({
      balance: Number(fresh.balance),
      cat: activeCat.id,
      counts,
      total: filtered.length,
      items: filtered.slice(0, limit),
      categories: ACTIVITY_CATS.map((c) => ({ id: c.id, label: c.label })),
    });
  });
}
