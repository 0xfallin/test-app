import { redirect } from 'next/navigation';
import { getCurrentUserSafe } from '../../lib/auth.js';
import LoginClient from './LoginClient.js';

export const metadata = { title: 'Log in · EmotradeX' };
export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }) {
  const user = await getCurrentUserSafe();
  if (user) {
    if (user.role === 'admin' || user.role === 'csr') redirect(user.must_change_password ? '/admin/password' : '/admin');
    redirect('/app');
  }
  const sp = (await searchParams) || {};
  const tab = sp.tab === 'join' ? 'join' : 'login';
  return <LoginClient initialTab={tab} />;
}
