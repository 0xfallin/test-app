'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '../../../components/icons.js';
import { useApi, api, toast, ErrorBox, PageHead, Spinner, CopyButton, AnimatedNumber } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { peso, nicePhone, fmtDate } from '../../../lib/format.js';
import { ROBOT_META } from '../../../lib/catalog.js';
import useIsMobile from '../../../components/useIsMobile.js';
import AccountMobile from '../../../components/mobile/AccountMobile.js';

const TILE_GROUPS = [
  {
    label: 'History',
    tiles: [
      { href: '/app/positions', icon: 'fleet', title: 'My fleet', text: 'Active & completed robots', tone: 'gold', gold: true },
      { href: '/app/activity', icon: 'activity', title: 'Activity', text: 'Every wallet transaction', tone: 'violet' },
      { href: '/app/withdraw/history', icon: 'history', title: 'Withdraw history', text: 'Payout requests & status', tone: 'sky' },
      { href: '/app/notifications', icon: 'bell', title: 'Notifications', text: 'Wallet & robot updates', tone: 'pink' },
    ],
  },
  {
    label: 'Activities',
    tiles: [
      { href: '/app/referral', icon: 'team', title: 'Invite & earn', text: 'Your referral code and team', tone: 'violet' },
      { href: '/app/checkin', icon: 'checkin', title: 'Daily check-in', text: 'Grow your streak for bigger rewards', tone: 'mint' },
      { href: '/app/capsules', icon: 'capsule', title: 'Lucky capsule', text: 'One free spin every day', tone: 'pink' },
      { href: '/app/giftcode', icon: 'gift', title: 'Gift code', text: 'Redeem a promo code', tone: 'sky' },
    ],
  },
  {
    label: 'Services',
    tiles: [
      { href: '/app/payout', icon: 'bank', title: 'Payout wallets', text: 'GCash, Maya, GoTyme or bank', tone: 'mint' },
      { href: '/app/topup', icon: 'topup', title: 'Top up wallet', text: 'GCash, QR Ph, Maya or GoTyme', tone: 'sky' },
      { href: '/app/support', icon: 'support', title: 'Support', text: 'Chat with our team', tone: 'violet' },
      { href: '/app/download', icon: 'download', title: 'Get the app', text: 'Android APK & web app', tone: 'gold' },
    ],
  },
  {
    label: 'Settings',
    tiles: [
      { href: '/app/account/profile', icon: 'user', title: 'Edit profile', text: 'Name & robot avatar', tone: 'violet' },
      { href: '/app/account/email', icon: 'email', title: 'Recovery email', text: 'Add or verify your email', tone: 'sky' },
      { href: '/app/account/password', icon: 'key', title: 'Change password', text: 'Update your sign-in password', tone: 'gold' },
    ],
  },
];

const ROW_TONE = { violet: 'violet', sky: 'sky', gold: 'gold', mint: 'mint', pink: 'pink' };

const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_PRIMARY = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!`;
const BTN_PRIMARY_SM = `${BTN_PRIMARY} ${BTN_SM}`;
const BTN_SOFT = `${BTN_BASE} text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!`;
const BTN_SOFT_SM = `${BTN_SOFT} ${BTN_SM}`;
const BTN_GHOST = `${BTN_BASE} bg-transparent!`;
const BTN_GHOST_SM = `${BTN_GHOST} ${BTN_SM}`;
const BTN_DANGER = `${BTN_BASE} text-[color:var(--ap-red)]! bg-[var(--ap-red-soft)]! border-[color:color-mix(in_srgb,var(--ap-red)_20%,transparent)]!`;

const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_SLATE = `${CHIP} bg-[var(--ap-slate-soft)] text-muted`;
const CHIP_VIOLET = `${CHIP} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]`;
const CHIP_SKY = `${CHIP} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const CHIP_WARN = `${CHIP} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`;
const CHIP_SM = `h-[22px]! text-[10px]!`;

const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_LG = `${CARD} p-[24px] max-[560px]:p-[16px]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;
const SUB = `text-[13.5px] leading-[1.55] text-muted max-w-[640px]`;
const MONO = `font-mono tabular-nums`;
const SECTION_HEAD = `flex items-center justify-between gap-3 mt-[22px] mb-3 flex-wrap [&_h2]:text-[17px] [&_h2]:font-[720] [&_h2]:tracking-[-.02em] [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2`;

const LIST = `flex flex-col`;
const ROW = `group flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 first:pt-[2px] last:pb-[2px] last:border-b-0`;
const ROW_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-base [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]`;
const ROW_IC_TONES = {
  slate: `${ROW_IC} bg-[var(--ap-slate-soft)] text-muted`,
  violet: `${ROW_IC} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`,
  sky: `${ROW_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  mint: `${ROW_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  rose: `${ROW_IC} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]`,
  gold: `${ROW_IC} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`,
  pink: `${ROW_IC} bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]`,
};
const ROW_TX = `flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:truncate [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:truncate`;

const ACCT_HERO = `${CARD_LG} relative overflow-hidden flex items-center gap-4 flex-wrap mb-4 bg-[radial-gradient(80%_120%_at_100%_0%,rgba(213,113,76,.18),transparent_55%),radial-gradient(70%_110%_at_0%_100%,rgba(212,155,126,.16),transparent_55%),var(--ap-card-bg)] [animation:ap-card-in_.5s_cubic-bezier(.16,1,.3,1)_both] [&_h2]:text-[clamp(21px,2.4vw,26px)] [&_h2]:font-[760] [&_h2]:tracking-[-.03em] [&_h2]:leading-[1.15] max-[560px]:p-4 max-[560px]:gap-3 max-[560px]:rounded-[22px]`;
const ACCT_AVATAR = `w-[84px] h-[84px] rounded-[26px] flex-none grid place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_35%,rgba(213,113,76,.24),rgba(212,155,126,.18))] border border-[color-mix(in_srgb,var(--ap-violet)_26%,transparent)] max-[560px]:w-16 max-[560px]:h-16 max-[560px]:rounded-[20px] [&_img]:w-[86%] [&_img]:h-[86%] [&_img]:object-contain [&_img]:block`;
const ACCT_BAL = `min-w-[196px] px-4 py-3 rounded-[18px] bg-[color-mix(in_srgb,var(--surface,#fff)_76%,transparent)] border border-line max-[560px]:w-full max-[560px]:min-w-0 [&>small]:block [&>small]:text-[10.5px] [&>small]:font-[750] [&>small]:uppercase [&>small]:tracking-[.06em] [&>small]:text-muted [&>b]:block [&>b]:text-[26px] [&>b]:font-[780] [&>b]:tracking-[-.035em] [&>b]:mt-[2px] [&>b]:tabular-nums`;
const LICENCE = `relative [flex:1_0_100%] overflow-hidden flex items-stretch gap-[14px] px-[18px] py-4 rounded-[20px] text-[#F9F4EF] bg-[radial-gradient(110%_140%_at_92%_4%,rgba(214,160,133,.62),transparent_52%),linear-gradient(135deg,#372419_0%,#533625_52%,#271A12_100%)] shadow-[0_18px_34px_-22px_rgba(43,28,19,.7),inset_0_0_0_1px_rgba(255,255,255,.08)] min-w-0 [&::before]:content-[''] [&::before]:absolute [&::before]:inset-0 [&::before]:bg-[radial-gradient(rgba(255,255,255,.14)_1px,transparent_1px)] [&::before]:[background-size:16px_16px] [&::before]:opacity-30 [&::before]:pointer-events-none [&::after]:content-[''] [&::after]:absolute [&::after]:right-[14px] [&::after]:-bottom-[30px] [&::after]:w-[150px] [&::after]:h-[150px] [&::after]:rounded-full [&::after]:bg-[radial-gradient(circle,rgba(255,194,58,.28),transparent_68%)] [&::after]:pointer-events-none`;
const LIC_BOT = `absolute right-[98px] -bottom-4 z-[1] w-[88px] opacity-[.28] [filter:grayscale(.2)] pointer-events-none max-[560px]:hidden`;
const LIC_MAIN = `relative z-[1] flex-1 min-w-0 flex flex-col gap-[9px]`;
const LIC_TOP = `flex items-center gap-2 flex-wrap [&>b]:text-[10px] [&>b]:font-[780] [&>b]:tracking-[.18em] [&>b]:uppercase [&>b]:text-[#EFE2D6]`;
const LIC_CHIP = `w-[34px] h-6 rounded-[6px] bg-[linear-gradient(135deg,#F2CE8E,#E6A23C_55%,#E29A16)] shadow-[inset_0_0_0_1px_rgba(110,65,0,.35)] flex flex-col justify-center gap-[3px] px-[6px] flex-none [&_i]:h-[1.5px] [&_i]:rounded-[2px] [&_i]:bg-[rgba(110,65,0,.4)] [&_i:nth-child(2)]:w-[60%]`;
const LIC_NAME = `text-[19px] font-[780] tracking-[-.025em] text-white leading-[1.1] [overflow-wrap:anywhere]`;
const LIC_NUM = `font-mono text-[12.5px] tracking-[.08em] text-[#EFE2D6]`;
const LIC_GRID = `grid grid-cols-4 gap-x-[10px] gap-y-2 mt-[2px] pt-[10px] border-t border-dashed border-[rgba(255,255,255,.16)] max-[560px]:grid-cols-2 [&>div]:min-w-0 [&_small]:block [&_small]:text-[8.5px] [&_small]:font-[720] [&_small]:tracking-[.1em] [&_small]:uppercase [&_small]:text-[#E0A792] [&_small]:mb-[2px] [&_b]:block [&_b]:text-[12px] [&_b]:font-[720] [&_b]:text-[#FAF6F2] [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis`;
const LIC_QR = `relative z-[2] w-[76px] h-[76px] rounded-[14px] flex-none grid place-items-center text-[#3D281C] bg-[#FAF6F2] shadow-[0_10px_20px_-10px_rgba(0,0,0,.5)] self-center max-[560px]:w-[58px] max-[560px]:h-[58px] max-[560px]:[&_svg]:w-8 max-[560px]:[&_svg]:h-8`;

const ACCT_GRID = `grid grid-cols-2 gap-4 mb-1 items-start max-[960px]:grid-cols-1`;
const PREF = `flex items-center justify-between gap-[10px] px-0 py-[11px] border-b border-[color-mix(in_srgb,var(--ap-border)_70%,transparent)] flex-wrap first:pt-0 last:border-b-0 last:pb-0`;
const PREF_TX = `min-w-0 [flex:1_1_140px] [&_b]:block [&_b]:text-[13px] [&_b]:font-[680] [&_small]:block [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:leading-[1.45] [&_small]:mt-px`;
const SEG = `relative inline-flex items-center gap-[3px] p-1 rounded-[13px] bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-none [&_button]:relative [&_button]:overflow-hidden [&_button]:inline-flex [&_button]:items-center [&_button]:gap-[6px] [&_button]:h-[34px] [&_button]:px-[14px] [&_button]:rounded-[10px] [&_button]:border-0 [&_button]:bg-transparent [&_button]:text-muted [&_button]:text-[12.5px] [&_button]:font-[650] [&_button]:cursor-pointer [&_button]:whitespace-nowrap [&_button]:[transition:transform_.16s_ease,color_.16s_ease,background_.16s_ease,box-shadow_.16s_ease] hover:[&_button]:text-ink [&_button]:active:scale-[.97] [&_button.on]:text-ink [&_button.on]:bg-[var(--surface,#fff)] [&_button.on]:shadow-[0_4px_12px_-6px_rgba(46,30,20,.28),0_0_0_1px_var(--ap-border)]`;

const ACCT_GROUP = `mb-[14px]`;
const ACCT_GROUP_H = `flex items-center gap-[7px] mx-[2px] mb-2 text-[10px] font-[780] tracking-[.12em] uppercase text-muted [&_i]:w-[6px] [&_i]:h-[6px] [&_i]:rounded-full [&_i]:bg-[var(--ap-violet)]`;
const ACCT_TILES = `grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-[10px] max-[560px]:grid-cols-1`;
const ACCT_TILE = `flex items-center gap-[10px] px-[14px] py-3 rounded-[18px] border border-line bg-[var(--ap-card-bg)] shadow-sm text-inherit [transition:transform_.15s,border-color_.15s,box-shadow_.15s] hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--ap-violet)_36%,transparent)] hover:shadow-[var(--ap-shadow)] [animation:ap-card-in_.42s_cubic-bezier(.16,1,.3,1)_both] [animation-delay:calc(var(--i,0)*40ms)] [&>svg]:text-muted [&>svg]:flex-none`;
const ACCT_TILE_GOLD = `bg-[linear-gradient(110deg,#FFF8E2,#FFEFC0)]! border-[rgba(255,194,58,.42)]! dark:bg-[linear-gradient(110deg,rgba(255,194,58,.13),rgba(255,159,67,.07))]! dark:border-[rgba(255,194,58,.26)]!`;
const ACCT_TILE_GOLD_IC = `bg-white! text-[#C9820A]! dark:bg-[rgba(255,255,255,.1)]! dark:text-[#F2CE8E]!`;
const ACCT_TILE_TX = `flex-1 min-w-0 flex flex-col gap-px [&_b]:text-[13px] [&_b]:font-[680] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:leading-[1.4]`;
const DOT_LIVE = `w-2 h-2 rounded-full bg-[#22C55E] shadow-[0_0_0_4px_var(--ap-green-soft)] flex-none`;


function AccountDesktop() {
  const router = useRouter();
  const { data, loading, error, reload, setData } = useApi('/api/account');
  const positionsApi = useApi('/api/positions');
  const [savingPref, setSavingPref] = useState(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (data?.user && !savingPref) {
      try {
        if (data.user.theme) { document.documentElement.dataset.theme = data.user.theme; localStorage.setItem('bota-theme', data.user.theme); }
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.user?.id]);

  if (loading && !data) return <EmotradexLoader label="Loading your account" />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const user = data.user;
  const security = data.security || {};
  const tier = user.role === 'admin' ? 'Administrator' : user.role === 'csr' ? 'Support agent' : 'Member';
  const avatarKind = ROBOT_META[user.avatar_key] ? user.avatar_key : 'nova';
  const positions = positionsApi.data?.positions || [];
  const activeFleet = positions.filter((p) => !p.is_complete).length;
  const uid = `ETX-${String(user.username || user.id || '000000').replace(/\D/g, '').slice(-6).padStart(6, '0')}`;

  async function savePref(patch) {
    if (savingPref) return;
    setSavingPref('theme');
    try {
      const res = await api('/api/account', { method: 'PATCH', body: { action: 'preferences', theme: patch.theme, language: 'en' } });
      setData({ ...data, ...res, user: res.user, security: res.security || data.security, settings: res.settings || data.settings });
      if (patch.theme) {
        try { document.documentElement.dataset.theme = patch.theme; localStorage.setItem('bota-theme', patch.theme); } catch {}
      }
      toast(`Theme set to ${patch.theme}`);
      router.refresh();
    } catch (err) {
      toast(err.message || 'Could not save preference.', 'error');
    } finally {
      setSavingPref(null);
    }
  }

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
    router.replace('/login');
    router.refresh();
  }

  const checks = [
    { ok: !!security.verified_phone, label: 'Phone number verified', text: nicePhone(user.username), href: null },
    { ok: !!security.password_changed, label: 'Password set by you', text: security.password_changed ? 'Your own password is active' : 'Temporary password — change it now', href: '/app/account/password' },
    { ok: !!security.email_added && !!security.email_verified, label: 'Recovery email', text: security.email_added ? (security.email_verified ? user.email : `${user.email} · not verified yet`) : 'No email added yet', href: '/app/account/email' },
    { ok: !user.withdraw_locked, label: 'Account standing', text: user.withdraw_locked ? (user.lock_reason || 'Withdrawals on hold') : 'Good standing · withdrawals enabled', href: '/app/support' },
  ];

  let tileIndex = 0;

  return (
    <div>
      <PageHead
        icon="user"
        eyebrow="Your profile"
        title="Account"
        sub="Manage your personal details, sign-in security and app preferences."
        actions={<Link href="/app" className={BTN_GHOST_SM}><Icon name="home" size={15} /> Dashboard</Link>}
      />

      <div className={ACCT_HERO}>
        <span className={ACCT_AVATAR}><img src={`/robots/${avatarKind}.svg`} alt="" /></span>
        <div className="flex-1 min-w-0">
          <div className="flex gap-[6px] flex-wrap mb-[6px]">
            <span className={CHIP_VIOLET}>{tier}</span>
            <span className={CHIP_SLATE}>Member since {fmtDate(user.created_at)}</span>
            {user.is_demo ? <span className={CHIP_SKY}>Demo account</span> : null}
          </div>
          <h2>{user.full_name || 'EmotradeX member'}</h2>
          <p className={`${SUB} mt-1`}>{nicePhone(user.username)} · {user.email || 'No recovery email yet'}</p>
          <div className="flex gap-2 flex-wrap mt-[10px]">
            <Link href="/app/account/profile" className={BTN_SOFT_SM}><Icon name="edit" size={15} /> Edit profile</Link>
            <Link href="/app/account/password" className={BTN_GHOST_SM}><Icon name="key" size={15} /> Change password</Link>
          </div>
        </div>
        <div className={ACCT_BAL}>
          <small>Wallet balance</small>
          <AnimatedNumber as="b" value={Number(data.balance ?? user.balance ?? 0)} format={(n) => peso(n)} duration={820} />
          <div className="flex gap-2 mt-2">
            <Link href="/app/topup" className={BTN_PRIMARY_SM}>Top up</Link>
            <Link href="/app/withdraw" className={BTN_GHOST_SM}>Withdraw</Link>
          </div>
        </div>

        {/* Pilot licence card */}
        <div className={LICENCE}>
          <img className={LIC_BOT} src={`/robots/${avatarKind}.svg`} alt="" aria-hidden="true" />
          <div className={LIC_MAIN}>
            <div className={LIC_TOP}>
              <span className={LIC_CHIP} aria-hidden="true"><i /><i /><i /></span>
              <b>Pilot licence</b>
              <span className="ml-auto text-[10px] font-[750] tracking-[.08em] uppercase text-[#C8C6FF] inline-flex items-center gap-[5px]">
                <span className={DOT_LIVE} /> Active
              </span>
            </div>
            <div className={LIC_NAME}>{user.full_name || 'EmotradeX member'}</div>
            <div className={LIC_NUM}>{uid} · {nicePhone(user.username)}</div>
            <div className={LIC_GRID}>
              <div><small>Pilot since</small><b>{fmtDate(user.created_at)}</b></div>
              <div><small>Fleet</small><b>{activeFleet} active{positions.length > activeFleet ? ` · ${positions.length - activeFleet} done` : ''}</b></div>
              <div><small>Level</small><b>{tier}</b></div>
              <div><small>Referral code</small><b>{user.referral_code || '—'}</b></div>
            </div>
          </div>
          <div className={LIC_QR} aria-hidden="true"><Icon name="qr" size={46} /></div>
        </div>
      </div>

      <div className={ACCT_GRID}>
        <div className={CARD_LG}>
          <div className={CARD_H}><h3><Icon name="shield" size={17} /> Security &amp; account health</h3><small>{checks.filter((c) => c.ok).length}/{checks.length} complete</small></div>
          <div className={LIST}>
            {checks.map((c) => (
              <div key={c.label} className={ROW}>
                <span className={c.ok ? ROW_IC_TONES.mint : ROW_IC_TONES.gold}><Icon name={c.ok ? 'check' : 'warning'} size={17} /></span>
                <span className={ROW_TX}><b>{c.label}</b><small>{c.text}</small></span>
                {c.href ? <Link href={c.href} className={BTN_SOFT_SM}>{c.ok ? 'Manage' : 'Fix now'}</Link> : <span className={`${c.ok ? CHIP_OK : CHIP_WARN} ${CHIP_SM}`}>{c.ok ? 'Ready' : 'Action needed'}</span>}
              </div>
            ))}
          </div>
        </div>

        <div className={CARD_LG}>
          <div className={CARD_H}><h3><Icon name="settings" size={17} /> Preferences</h3></div>
          <div className={PREF}>
            <div className={PREF_TX}>
              <b>Appearance</b>
              <small>Choose light or dark mode for the whole app</small>
            </div>
            <div className={SEG} role="tablist" aria-label="Theme">
              <button type="button" role="tab" aria-selected={user.theme !== 'dark'} className={user.theme !== 'dark' ? 'on' : ''} onClick={() => user.theme !== 'dark' && savePref({ theme: 'light' })} disabled={!!savingPref}>
                <Icon name="sun" size={14} /> Light
              </button>
              <button type="button" role="tab" aria-selected={user.theme === 'dark'} className={user.theme === 'dark' ? 'on' : ''} onClick={() => user.theme !== 'dark' && savePref({ theme: 'dark' })} disabled={!!savingPref}>
                <Icon name="moon" size={14} /> Dark
              </button>
            </div>
          </div>
          <div className={PREF}>
            <div className={PREF_TX}>
              <b>Referral code</b>
              <small className={MONO}>{user.referral_code}</small>
            </div>
            <CopyButton text={user.referral_code} label="Copy" className={BTN_SOFT_SM} />
          </div>
          {savingPref ? <div className="mt-2"><Spinner label="Saving preference…" small /></div> : null}
        </div>
      </div>

      <div className={SECTION_HEAD}>
        <h2><Icon name="grid" size={18} /> Manage your account</h2>
      </div>
      {TILE_GROUPS.map((group) => (
        <div key={group.label} className={ACCT_GROUP}>
          <div className={ACCT_GROUP_H}><i /> {group.label}</div>
          <div className={ACCT_TILES}>
            {group.tiles.map((t) => {
              const idx = tileIndex++;
              return (
                <Link
                  key={t.href} href={t.href}
                  className={`${ACCT_TILE}${t.gold ? ` ${ACCT_TILE_GOLD}` : ''}`}
                  style={{ '--i': idx }}
                >
                  <span className={`${ROW_IC_TONES[ROW_TONE[t.tone] || 'slate']}${t.gold ? ` ${ACCT_TILE_GOLD_IC}` : ''}`}><Icon name={t.icon} size={19} /></span>
                  <span className={ACCT_TILE_TX}>
                    <b>{t.title}{t.href === '/app/positions' && positions.length ? ` · ${positions.length}` : ''}</b>
                    <small>{t.text}</small>
                  </span>
                  <Icon name="chevronRight" size={16} />
                </Link>
              );
            })}
          </div>
        </div>
      ))}

      <div className={`${CARD} mt-[18px] p-5 flex items-center justify-between gap-3 flex-wrap`}>
        <div>
          <b className="block text-[14px]">Sign out of this device</b>
          <small className="text-muted text-[12px]">You’ll need your number and password to sign back in.</small>
        </div>
        <button type="button" className={BTN_DANGER} onClick={signOut} disabled={signingOut}>
          {signingOut ? <Spinner label="Signing out…" small /> : <><Icon name="logout" size={16} /> Sign out</>}
        </button>
      </div>
    </div>
  );
}

export default function AccountPage() {
  const isMobile = useIsMobile();
  if (isMobile) return <AccountMobile />;
  return <AccountDesktop />;
}
