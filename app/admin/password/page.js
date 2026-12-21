import Link from 'next/link';
import { redirect } from 'next/navigation';
import Brand from '../../../components/Brand.js';
import Icon from '../../../components/icons.js';
import PasswordForm from '../../../components/PasswordForm.js';
import { getCurrentUserSafe } from '../../../lib/auth.js';
import { nicePhone } from '../../../lib/format.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Change password · EmotradeX Admin' };

export default async function AdminPasswordPage() {
  const user = await getCurrentUserSafe();
  if (!user) redirect('/login');
  if (user.role !== 'admin' && user.role !== 'csr') redirect('/app');
  const forced = !!user.must_change_password;

  return (
    <div className="min-h-[100dvh] block p-[26px_18px_60px] [background:radial-gradient(70%_50%_at_50%_0%,color-mix(in_srgb,var(--ap-violet)_12%,transparent),transparent_60%),radial-gradient(50%_40%_at_100%_100%,color-mix(in_srgb,var(--ap-cyan)_10%,transparent),transparent_60%),var(--bg,#FAF6F2)] text-[color:var(--ap-ink)] [font-family:var(--font-display),Geist,Geist_Fallback,system-ui,-apple-system,Segoe_UI,sans-serif] antialiased selection:bg-[rgba(216,123,90,.22)]">
      <div className="max-w-[480px] mx-auto">
        <div className="flex items-center justify-between gap-[10px] mb-[18px]">
          <Brand />
          <Link href={forced ? '/login' : '/admin'} className="relative overflow-hidden inline-flex items-center justify-center gap-[5px] h-[34px] px-[13px] rounded-full border border-line bg-transparent text-ink text-[12.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed aria-disabled:[transform:none]!"><Icon name="arrowLeft" size={15} /> {forced ? 'Back to login' : 'Back to admin'}</Link>
        </div>
        <div className="admin-login-card bg-[var(--ap-card-bg)] border border-line rounded-[26px] p-6 [box-shadow:var(--ap-shadow)] [@media(max-width:720px)]:p-[18px] [@media(max-width:720px)]:rounded-[22px]">
          <div className="mb-4">
            <span className="inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] p-[5px_10px] rounded-full dark:text-[#E9CCBE]"><Icon name="shield" size={13} /> {forced ? 'Security check' : 'Account security'}</span>
            <h1 className="text-[clamp(24px,3vw,28px)] font-[760] tracking-[-.03em] m-[10px_0_6px]">{forced ? 'Choose a new password' : 'Change password'}</h1>
            <p className="text-[13.5px] leading-[1.55] text-muted max-w-[640px]">
              {forced
                ? `Hi ${user.full_name || nicePhone(user.username)} — your account is using a temporary password. Set a new password to continue to the admin panel.`
                : `Signed in as ${user.full_name || nicePhone(user.username)} (${user.role === 'admin' ? 'Administrator' : 'Support agent'}). Choose a strong new password below.`}
            </p>
          </div>
          <PasswordForm forced={forced} role={user.role} homeHref="/admin" />
          <div className="flex items-start gap-[6px] mt-4 pt-[13px] border-t border-line text-[11.5px] leading-[1.5] text-muted [&_svg]:flex-none [&_svg]:mt-[2px]">
            <span><Icon name="lock" size={14} /> Staff accounts must use a personal password that only they know.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
