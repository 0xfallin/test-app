import { redirect } from 'next/navigation';
import { getCurrentUserSafe } from '../../lib/auth.js';
import SignupClient from './SignupClient.js';

export const metadata = { title: 'Join EmotradeX' };
export const dynamic = 'force-dynamic';

export default async function SignupPage({ searchParams }) {
  const user = await getCurrentUserSafe();
  if (user) redirect('/app');
  const sp = (await searchParams) || {};
  const ref = typeof sp.ref === 'string' ? sp.ref.toUpperCase().slice(0, 24) : '';
  return <SignupClient initialRef={ref} />;
}
