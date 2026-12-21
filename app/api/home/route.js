import { handle, json, requireUser } from '../../../lib/http.js';
import { homeSnapshot } from '../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    return json(await homeSnapshot(user));
  });
}
