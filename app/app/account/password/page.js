'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Icon from '../../../../components/icons.js';
import PasswordForm from '../../../../components/PasswordForm.js';
import { useApi, PageHead } from '../../../../components/ui.js';
import EmotradexLoader from '../../../../components/EmotradexLoader.js';
import useIsMobile from '../../../../components/useIsMobile.js';
import AccountPasswordMobile from '../../../../components/mobile/AccountPasswordMobile.js';


const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_PRIMARY = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!`;
const BTN_SOFT = `${BTN_BASE} text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!`;
const BTN_SOFT_SM = `${BTN_SOFT} ${BTN_SM}`;
const BTN_GHOST = `${BTN_BASE} bg-transparent!`;
const BTN_GHOST_SM = `${BTN_GHOST} ${BTN_SM}`;

const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_DOT = `before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current`;
const CHIP_SLATE = `${CHIP} bg-[var(--ap-slate-soft)] text-muted`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const CHIP_WARN = `${CHIP} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`;

const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_LG = `${CARD} p-[24px] max-[560px]:p-[16px]`;
const CARD_TINT = `${CARD_LG} bg-[linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;
const BANNER = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_INFO = `${BANNER} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;
const BANNER_WARN = `${BANNER} bg-[var(--ap-gold-soft)] text-[color:color-mix(in_srgb,var(--ap-gold)_78%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-gold)_25%,transparent)]`;
const BANNER_BAD = `${BANNER} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]`;
const BANNER_OK = `${BANNER} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] border-[color-mix(in_srgb,var(--ap-green)_22%,transparent)]`;

const GRID_TWO = `grid gap-4 grid-cols-2 max-[960px]:grid-cols-1 items-start`;
const FORM_STACK = `flex flex-col gap-[14px]`;
const FIELD = `flex flex-col gap-[6px] min-w-0 [&>label]:flex [&>label]:items-center [&>label]:justify-between [&>label]:gap-[8px] [&>label]:text-[12px] [&>label]:font-[700] [&>label]:text-muted [&>label]:tracking-[.01em]`;
const INPUT = `w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-dim placeholder:font-[450] focus:outline-none focus:border-[color:var(--ap-violet)] focus:shadow-[0_0_0_3px_var(--ap-violet-soft)]`;
const HINT = `text-[11.5px] text-muted leading-[1.45]`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const PROFILE_PREVIEW = `flex items-center gap-3 p-3 rounded-[18px] bg-[color-mix(in_srgb,var(--ap-ink)_3%,var(--surface,#fff))] border border-line max-[560px]:flex-wrap [&_b]:block [&_b]:text-[15px] [&_b]:font-[730] [&_b]:tracking-[-.015em] [&_b]:[overflow-wrap:anywhere] [&_small]:block [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:mt-px`;

const LIST = `flex flex-col`;
const ROW = `group flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 first:pt-[2px] last:pb-[2px] last:border-b-0`;
const ROW_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-base [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]`;
const ROW_IC_TONES = {
  mint: `${ROW_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  sky: `${ROW_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  violet: `${ROW_IC} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`,
};
const ROW_TX = `flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:truncate [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:truncate`;

const STEPS = `flex flex-col gap-3`;
const STEP = `flex gap-3 items-start [&_b]:block [&_b]:text-[13.5px] [&_b]:font-[680] [&_b]:mb-[2px] [&_p]:text-[12px] [&_p]:leading-[1.5] [&_p]:text-muted`;
const STEP_N = `w-[30px] h-[30px] rounded-[10px] grid place-items-center flex-none text-[12px] font-[750] text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]`;

function PasswordClient() {
  const sp = useSearchParams();
  const { data, loading } = useApi('/api/account');
  const forced = sp.get('force') === '1' || !!data?.user?.must_change_password;
  const role = data?.user?.role || 'member';

  if (loading && !data && !forced) return <EmotradexLoader label="Loading your account" />;

  return (
    <div>
      <PageHead
        back={forced ? undefined : { href: '/app/account', label: 'Account' }}
        icon="key"
        eyebrow="Sign-in security"
        title={forced ? 'Choose a new password' : 'Change password'}
        sub={forced
          ? 'Your account is using a temporary password. Set a new password that only you know to continue.'
          : 'Use a strong password you don’t use anywhere else. You’ll stay signed in on this device after changing it.'}
        actions={forced ? undefined : <Link href="/app/account" className={BTN_GHOST_SM}><Icon name="arrowLeft" size={15} /> Back to account</Link>}
      />

      <div className={GRID_TWO}>
        <PasswordForm forced={forced} role={role} homeHref={role === 'member' ? '/app' : '/admin'} />

        <div className="flex flex-col gap-4">
          <div className={CARD_TINT}>
            <div className={CARD_H}><h3><Icon name="shield" size={17} /> Password tips</h3></div>
            <div className={STEPS}>
              <div className={STEP}><span className={STEP_N}>1</span><div><b>Make it long and unique</b><p>Aim for at least 10 characters mixing letters, numbers and a symbol. Never reuse your password from another site.</p></div></div>
              <div className={STEP}><span className={STEP_N}>2</span><div><b>Don’t use personal details</b><p>Avoid your name, birthday, phone number or the word “password”. These are easy for others to guess.</p></div></div>
              <div className={STEP}><span className={STEP_N}>3</span><div><b>Keep it private</b><p>EmotradeX staff will never ask for your password in chat, SMS or email. Only enter it on this site.</p></div></div>
            </div>
          </div>
          <div className={CARD_LG}>
            <div className={CARD_H}><h3><Icon name="lock" size={17} /> Account security</h3></div>
            <div className={LIST}>
              <div className={ROW}><span className={ROW_IC_TONES.mint}><Icon name="phone" size={17} /></span><span className={ROW_TX}><b>10-digit number</b><small>Your username is your verified PH mobile number</small></span></div>
              <div className={ROW}><span className={ROW_IC_TONES.sky}><Icon name="shield" size={17} /></span><span className={ROW_TX}><b>Hashed &amp; salted</b><small>Passwords are stored with scrypt — never in plain text</small></span></div>
              <div className={ROW}><span className={ROW_IC_TONES.violet}><Icon name="logout" size={17} /></span><span className={ROW_TX}><b>Single active session</b><small>Signing in on another device may sign this one out</small></span></div>
            </div>
            <Link href="/app/support" className={`${BTN_SOFT_SM} w-full mt-[14px]`}><Icon name="support" size={15} /> Forgot your password? Contact support</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PasswordPage() {
  const isMobile = useIsMobile();
  return (
    <Suspense fallback={<EmotradexLoader label="Loading your account" />}>
      {isMobile ? <AccountPasswordMobile /> : <PasswordClient />}
    </Suspense>
  );
}
