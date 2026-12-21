import { redirect } from 'next/navigation';
import { getCurrentUserSafe } from '../lib/auth.js';

export const dynamic = 'force-dynamic';

export default async function RootPage() {
  const user = await getCurrentUserSafe();
  if (!user) redirect('/login');
  if (user.role === 'admin' || user.role === 'csr') redirect(user.must_change_password ? '/admin/password' : '/admin');
  redirect('/app');
}
