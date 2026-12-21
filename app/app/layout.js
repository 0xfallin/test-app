import { redirect } from 'next/navigation';
import { getCurrentUserSafe } from '../../lib/auth.js';
import AppShell from '../../components/AppShell.js';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }) {
  const user = await getCurrentUserSafe();
  if (!user) redirect('/login');
  return <AppShell user={user}>{children}</AppShell>;
}
