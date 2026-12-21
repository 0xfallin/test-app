import { handle, json } from '../../../../lib/http.js';
import { getCurrentUser } from '../../../../lib/auth.js';
import { sanitizeUser } from '../../../../lib/format.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handle(async () => {
    const user = await getCurrentUser();
    return json({ user: sanitizeUser(user) });
  });
}
