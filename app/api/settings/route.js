import { handle, json } from '../../../lib/http.js';
import { getSettings } from '../../../lib/finance.js';
import { publicSettings } from '../../../lib/app-data.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const settings = await getSettings();
    return json({ settings: publicSettings(settings) });
  });
}
