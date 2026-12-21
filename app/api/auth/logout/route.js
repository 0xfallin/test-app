import { handle, json } from '../../../../lib/http.js';
import { getCurrentUser, logoutSession, audit } from '../../../../lib/auth.js';

export const dynamic = 'force-dynamic';

export async function POST() {
  return handle(async () => {
    const user = await getCurrentUser().catch(() => null);
    if (user) await audit(user, 'logout', user.username);
    await logoutSession();
    return json({ ok: true });
  });
}
