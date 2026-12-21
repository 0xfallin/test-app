'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Brand from '../../components/Brand.js';
import Icon from '../../components/icons.js';
import { useApi, api, ErrorBox, Avatar } from '../../components/ui.js';
import EmotradexLoader from '../../components/EmotradexLoader.js';
import OverviewTab from './tabs/OverviewTab.js';
import MembersTab from './tabs/MembersTab.js';
import DepositsTab from './tabs/DepositsTab.js';
import WithdrawalsTab from './tabs/WithdrawalsTab.js';
import GiftCodesTab from './tabs/GiftCodesTab.js';
import SettingsTab from './tabs/SettingsTab.js';
import SupportTab from './tabs/SupportTab.js';
import AuditTab from './tabs/AuditTab.js';
import { nicePhone } from '../../lib/format.js';
import { cn } from '../../lib/utils.js';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'grid', group: 'Dashboard' },
  { id: 'members', label: 'Members', icon: 'users', group: 'Manage' },
  { id: 'deposits', label: 'Deposits', icon: 'topup', group: 'Manage', badge: (o) => o.pending_deposits },
  { id: 'withdrawals', label: 'Withdrawals', icon: 'withdraw', group: 'Manage', badge: (o) => o.pending_withdrawals },
  { id: 'giftcodes', label: 'Gift codes', icon: 'gift', group: 'Manage' },
  { id: 'settings', label: 'Settings', icon: 'settings', group: 'Site' },
  { id: 'support', label: 'Support', icon: 'support', group: 'Site', badge: (o) => o.support_unread },
  { id: 'audit', label: 'Audit log', icon: 'list', group: 'Site' },
];

const ADMIN_ROOT = 'min-h-dvh flex flex-col [background:radial-gradient(60%_40%_at_100%_0%,color-mix(in_srgb,var(--ap-violet)_7%,transparent),transparent_60%),var(--bg,#FAF6F2)] text-[color:var(--ap-ink)] [font-family:var(--font-display),Geist,Geist_Fallback,system-ui,-apple-system,Segoe_UI,sans-serif] antialiased selection:bg-[rgba(216,123,90,.22)]';
const BOOT = 'min-h-[70vh] grid place-items-center p-6 w-full';

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_GHOST = 'border-line bg-transparent text-ink hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';

const ICON_BTN = 'relative overflow-hidden w-[38px] h-[38px] rounded-[12px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_82%,transparent)] text-ink inline-grid place-items-center cursor-pointer flex-none [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] hover:-translate-y-px active:scale-[.97] disabled:opacity-50 disabled:cursor-default [@media(max-width:560px)]:w-[34px] [@media(max-width:560px)]:h-[34px] [@media(max-width:560px)]:rounded-[10px]';

const NAV_BASE = 'flex items-center gap-[9px] w-full h-10 px-[10px] border-0 rounded-xl bg-transparent text-muted text-[13px] font-semibold cursor-pointer text-left [transition:background_.15s,color_.15s] hover:bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] hover:text-ink [@media(max-width:960px)]:w-auto [@media(max-width:960px)]:h-9 [@media(max-width:960px)]:px-[10px] [@media(max-width:960px)]:whitespace-nowrap [@media(max-width:960px)]:flex-none';
const NAV_ON = 'bg-[linear-gradient(135deg,rgba(213,113,76,.17),rgba(212,155,126,.16))] text-ink font-bold [box-shadow:inset_0_0_0_1px_rgba(221,140,110,.18)]';
const NAV_ICO = 'w-7 h-7 rounded-[9px] flex-none grid place-items-center bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] text-muted [transition:.15s] [@media(max-width:960px)]:w-6 [@media(max-width:960px)]:h-6 [@media(max-width:960px)]:rounded-lg';
const NAV_ICO_ON = 'text-white bg-[linear-gradient(135deg,#D16239,#CF8F6F)] [box-shadow:0_6px_14px_-8px_rgba(217,126,93,.8)]';

const SIDE = 'sticky top-16 h-[calc(100dvh-64px)] overflow-y-auto px-3 pt-4 pb-[14px] flex flex-col gap-[14px] border-r border-line [scrollbar-width:thin] [@media(max-width:960px)]:z-40 [@media(max-width:960px)]:h-auto [@media(max-width:960px)]:flex-row [@media(max-width:960px)]:items-center [@media(max-width:960px)]:gap-[6px] [@media(max-width:960px)]:overflow-x-auto [@media(max-width:960px)]:overflow-y-hidden [@media(max-width:960px)]:px-[14px] [@media(max-width:960px)]:pt-2 [@media(max-width:960px)]:pb-2 [@media(max-width:960px)]:border-r-0 [@media(max-width:960px)]:border-b [@media(max-width:960px)]:border-line [@media(max-width:960px)]:bg-[color-mix(in_srgb,var(--surface,#fff)_92%,transparent)] [@media(max-width:960px)]:backdrop-blur-[18px]';

const TOAST = 'relative overflow-hidden flex items-center gap-[9px] max-w-[min(380px,calc(100vw-32px))] px-[14px] pt-[11px] pb-[13px] rounded-[15px] bg-[color-mix(in_srgb,var(--surface,#fff)_94%,transparent)] border border-line [box-shadow:var(--ap-shadow-lg)] text-[12.5px] font-semibold text-ink backdrop-blur-[14px] [animation:ap-toast-in_.28s_cubic-bezier(.16,1,.3,1)_both] pointer-events-auto [@media(max-width:960px)]:max-w-full [@media(max-width:960px)]:w-full';

export default function AdminClient() {
  const router = useRouter();
  const { data, loading, error, reload } = useApi('/api/admin/data');
  const [tab, setTab] = useState('overview');
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
  const [theme, setTheme] = useState('light');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    try { setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'); } catch {}
  }, []);

  function notify(message, type = 'ok') {
    const id = ++toastId.current;
    setToasts((list) => [...list.slice(-3), { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4200);
  }

  async function act(body, success) {
    const res = await api('/api/admin/action', { method: 'POST', body });
    await reload({ silent: true });
    if (success) notify(success);
    return res;
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      document.documentElement.dataset.theme = next;
      localStorage.setItem('bota-theme', next);
    } catch {}
  }

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
    router.replace('/login');
    router.refresh();
  }

  if (loading && !data) return <div className={ADMIN_ROOT}><EmotradexLoader label="Loading admin" /></div>;
  if (error && !data) {
    return (
      <div className={ADMIN_ROOT}>
        <div className={BOOT}>
          <ErrorBox message={error} onRetry={reload} />
          <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
            <Link href="/app" className={cn(BTN_BASE, BTN_GHOST, BTN_SM)}>Back to app</Link>
            <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM)} onClick={signOut}>Sign out</button>
          </div>
        </div>
      </div>
    );
  }
  if (!data) return null;

  const me = data.me;
  const o = data.overview;
  const groups = [];
  for (const t of TABS) {
    let g = groups.find((x) => x.label === t.group);
    if (!g) { g = { label: t.group, items: [] }; groups.push(g); }
    g.items.push(t);
  }

  const common = { data, act, notify, reload, navigate: setTab };

  return (
    <div className={ADMIN_ROOT}>
      <header className="sticky top-0 z-50 h-16 flex items-center gap-[10px] px-5 border-b border-line bg-[color-mix(in_srgb,var(--bg,#FAF6F2)_82%,transparent)] backdrop-blur-[18px] [@media(max-width:720px)]:px-3 [@media(max-width:720px)]:gap-[6px]">
        <Link href="/admin" className="inline-flex items-center flex-none text-inherit no-underline [@media(max-width:560px)]:[&_svg]:max-h-6 [@media(max-width:560px)]:[&_img]:max-h-6" aria-label="EmotradeX admin"><Brand /></Link>
        <span className="inline-flex items-center gap-[5px] h-[26px] px-[10px] rounded-full text-[10.5px] font-[750] tracking-[.06em] uppercase text-[color:var(--ap-violet)] dark:text-[#EBD1C4] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] whitespace-nowrap [@media(max-width:720px)]:hidden"><Icon name="shield" size={13} /> Admin panel</span>
        <div className="ml-auto flex items-center gap-[6px] min-w-0">
          <button type="button" className={ICON_BTN} onClick={() => reload({ silent: true })} aria-label="Refresh data" title="Refresh data"><Icon name="refresh" size={17} /></button>
          <button type="button" className={ICON_BTN} onClick={toggleTheme} aria-label="Toggle theme" title={theme === 'dark' ? 'Light mode' : 'Dark mode'}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} /></button>
          <Link href="/app" className={cn(BTN_BASE, BTN_GHOST, BTN_SM, '[@media(max-width:1180px)]:hidden')}><Icon name="external" size={15} /> Member app</Link>
          <span className="flex items-center gap-2 py-[3px] pr-[10px] pl-[4px] rounded-full border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_80%,transparent)] min-w-0 [@media(max-width:960px)]:p-[3px]">
            <Avatar kind={me.avatar_key || 'nova'} size={34} />
            <span className="flex flex-col leading-[1.22] min-w-0 [@media(max-width:960px)]:hidden"><b className="text-[12px] font-bold whitespace-nowrap overflow-hidden text-ellipsis max-w-[130px]">{me.full_name || nicePhone(me.username)}</b><small className="text-[10px] text-muted whitespace-nowrap">{me.role === 'admin' ? 'Administrator' : 'Support agent'}</small></span>
          </span>
          <button type="button" className={ICON_BTN} onClick={signOut} disabled={signingOut} aria-label="Sign out" title="Sign out"><Icon name="logout" size={17} /></button>
        </div>
      </header>

      <div className="flex-1 w-full max-w-[1520px] mx-auto grid grid-cols-[232px_minmax(0,1fr)] items-start [@media(max-width:960px)]:grid-cols-1">
        <aside className={SIDE} aria-label="Admin sections">
          {groups.map((g) => (
            <div key={g.label} className="flex flex-col gap-[2px] [@media(max-width:960px)]:flex-row [@media(max-width:960px)]:gap-1 [@media(max-width:960px)]:flex-none">
              <span className="px-[10px] pt-1 pb-[5px] text-[10px] font-[750] tracking-[.1em] uppercase text-[color:var(--dim,#AF8170)] [@media(max-width:960px)]:hidden">{g.label}</span>
              {g.items.map((t) => {
                const badge = t.badge ? Number(t.badge(o) || 0) : 0;
                const active = tab === t.id;
                return (
                  <button key={t.id} type="button" className={cn(NAV_BASE, active && NAV_ON)} onClick={() => setTab(t.id)} aria-current={active ? 'page' : undefined}>
                    <span className={cn(NAV_ICO, active && NAV_ICO_ON)}><Icon name={t.icon} size={17} /></span>
                    <span className="flex-1 min-w-0 whitespace-nowrap overflow-hidden text-ellipsis">{t.label}</span>
                    {badge > 0 ? <span className="min-w-5 h-5 px-[6px] rounded-full grid place-items-center text-[10.5px] font-[750] text-white bg-[linear-gradient(135deg,#E87070,#E5407A)]">{badge > 99 ? '99+' : badge}</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
          <div className="mt-auto flex flex-col gap-1 px-2 pt-3 pb-[2px] border-t border-line [@media(max-width:960px)]:hidden">
            <span className="inline-flex items-center gap-[6px] text-[11px] font-[650] text-ink"><span className="w-2 h-2 rounded-full bg-[var(--ap-green)] [box-shadow:0_0_0_4px_var(--ap-green-soft)] flex-none" /> System live</span>
            <small className="text-[10.5px] text-muted leading-[1.45]">{o.members} members · {o.total_positions} robots hired</small>
          </div>
        </aside>

        <main className="min-w-0 pt-6 px-[26px] pb-[72px] w-full max-w-[1240px] [@media(max-width:960px)]:px-4 [@media(max-width:960px)]:pt-[18px] [@media(max-width:960px)]:pb-16 [@media(max-width:960px)]:max-w-none [@media(max-width:560px)]:px-3 [@media(max-width:560px)]:pt-4 [@media(max-width:560px)]:pb-[60px]">
          {tab === 'overview' ? <OverviewTab {...common} /> : null}
          {tab === 'members' ? <MembersTab {...common} /> : null}
          {tab === 'deposits' ? <DepositsTab {...common} /> : null}
          {tab === 'withdrawals' ? <WithdrawalsTab {...common} /> : null}
          {tab === 'giftcodes' ? <GiftCodesTab {...common} /> : null}
          {tab === 'settings' ? <SettingsTab {...common} /> : null}
          {tab === 'support' ? <SupportTab {...common} /> : null}
          {tab === 'audit' ? <AuditTab {...common} /> : null}
        </main>
      </div>

      <div className="fixed right-[22px] bottom-[22px] z-[400] flex flex-col gap-2 items-end pointer-events-none [@media(max-width:960px)]:left-3 [@media(max-width:960px)]:right-3 [@media(max-width:960px)]:bottom-[92px] [@media(max-width:960px)]:items-center" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={TOAST} role="status">
            <span className={cn('w-6 h-6 rounded-lg grid place-items-center flex-none text-[color:var(--ap-green)] bg-[var(--ap-green-soft)]', t.type === 'error' && 'text-[color:var(--ap-red)] bg-[var(--ap-red-soft)]')}><Icon name={t.type === 'error' ? 'warning' : 'check'} size={16} /></span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
