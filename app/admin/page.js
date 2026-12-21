import { redirect } from 'next/navigation';
import { getCurrentUserSafe } from '../../lib/auth.js';
import AdminClient from './AdminClient.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin panel · EmotradeX' };

export default async function AdminPage() {
  const user = await getCurrentUserSafe();
  if (!user) redirect('/login');
  if (user.role !== 'admin' && user.role !== 'csr') redirect('/app');
  if (user.must_change_password) redirect('/admin/password');
  return <AdminClient />;
}
