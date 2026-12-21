'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import Robot from '../../../components/Robot.js';
import { useApi, api, toast, publishNotifications, ErrorBox, PageHead, Segmented, EmptyState, Spinner, AnimatedNumber } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { fmtDateTime, timeAgo } from '../../../lib/format.js';

import useIsMobile from '../../../components/useIsMobile.js';
import NotificationsMobile from '../../../components/mobile/NotificationsMobile.js';

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color:color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!';
const BTN_PRIMARY = 'text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!';
const BTN_SOFT = 'text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!';
const BTN_GHOST = 'bg-transparent!';
const BTN_SM = 'h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!';
const CHIP_BASE = 'inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent';
const CHIP_TONES = {
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]',
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  slate: 'bg-[var(--ap-slate-soft)] text-muted',
};
const ROW_IC_BASE = 'w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-[16px] [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]';
const ROW_IC_TONES = {
  slate: 'bg-[var(--ap-slate-soft)] text-muted',
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  rose: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  mint: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  pink: 'bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]',
};
const ROW_TX_BASE = 'flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis';
const MINI_NOTE = 'text-[11px] leading-[1.5] text-muted';

const KIND_META = {
  topup: { icon: 'topup', tone: 'sky' },
  withdrawal: { icon: 'withdraw', tone: 'rose' },
  earning: { icon: 'trend', tone: 'mint' },
  checkin: { icon: 'checkin', tone: 'mint' },
  capsule: { icon: 'capsule', tone: 'pink' },
  giftcode: { icon: 'gift', tone: 'sky' },
  team: { icon: 'team', tone: 'gold' },
  referral: { icon: 'team', tone: 'gold' },
  info: { icon: 'bell', tone: 'violet' },
  announcement: { icon: 'megaphone', tone: 'violet' },
};
const ROW_TONE = { sky: 'sky', rose: 'rose', mint: 'mint', pink: 'pink', gold: 'gold', violet: 'violet' };
const SWIPE_THRESHOLD = 90;

export default function NotificationsPage() {
  const { data, loading, error, reload, setData } = useApi('/api/notifications');
  const isMobile = useIsMobile();
  const [tab, setTab] = useState('all');
  const [busyAll, setBusyAll] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [drag, setDrag] = useState({ id: null, dx: 0 });
  const dragRef = useRef(null);

  const items = data?.notifications || [];
  const unreadCount = data?.unread ?? items.filter((n) => !n.read).length;
  const readCount = items.filter((n) => n.read).length;
  const filtered = useMemo(() => (tab === 'unread' ? items.filter((n) => !n.read) : tab === 'read' ? items.filter((n) => n.read) : items), [items, tab]);

  if (isMobile) return <NotificationsMobile data={data} error={error} reload={reload} setData={setData} />;
  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  async function markAll() {
    if (busyAll || unreadCount === 0) return;
    setBusyAll(true);
    try {
      await api('/api/notifications', { method: 'PATCH', body: {} });
      setData({ unread: 0, notifications: items.map((n) => ({ ...n, read: true, read_at: n.read_at || new Date().toISOString() })) });
      publishNotifications();
      toast('All notifications marked as read');
    } catch (err) {
      toast(err.message || 'Could not update notifications.', 'error');
    } finally {
      setBusyAll(false);
    }
  }

  async function markOne(n) {
    if (n.read || busyId) return;
    setBusyId(n.id);
    try {
      await api('/api/notifications', { method: 'PATCH', body: { ids: [n.id] } });
      setData({ unread: Math.max(0, unreadCount - 1), notifications: items.map((x) => (x.id === n.id ? { ...x, read: true, read_at: new Date().toISOString() } : x)) });
      publishNotifications();
    } catch (err) {
      toast(err.message || 'Could not mark as read.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function clearRead() {
    if (clearing || readCount === 0) return;
    setClearing(true);
    try {
      await api('/api/notifications', { method: 'DELETE' });
      const remaining = items.filter((n) => !n.read);
      setData({ unread: unreadCount, notifications: remaining });
      publishNotifications();
      toast('Read notifications cleared');
    } catch (err) {
      toast(err.message || 'Could not clear notifications.', 'error');
    } finally {
      setClearing(false);
    }
  }

  function onPointerDown(e, n) {
    if (n.read || busyId) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = { id: n.id, x: e.clientX, y: e.clientY, dx: 0, moved: false, pid: e.pointerId, el: e.currentTarget };
  }

  function onPointerMove(e) {
    const d = dragRef.current;
    if (!d || d.id === null || d.pid !== e.pointerId) return;
    const rawDx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.abs(rawDx) > 7 && Math.abs(rawDx) > Math.abs(dy)) {
        d.moved = true;
        try { d.el?.setPointerCapture?.(d.pid); } catch {}
      } else if (Math.abs(dy) > 10) {
        dragRef.current = null;
        setDrag({ id: null, dx: 0 });
        return;
      } else return;
    }
    const dx = Math.min(0, Math.max(-140, rawDx));
    d.dx = dx;
    setDrag({ id: d.id, dx });
  }

  function onPointerEnd(e, n) {
    const d = dragRef.current;
    if (!d || d.id !== n.id) return;
    const { dx, moved } = d;
    dragRef.current = null;
    setDrag({ id: null, dx: 0 });
    if (moved && dx <= -SWIPE_THRESHOLD) markOne(n);
  }

  return (
    <div>
      <PageHead
        icon="bell"
        eyebrow="Inbox"
        title="Notifications"
        sub="Payouts, top-ups, withdrawals, robot updates and announcements — everything important shows up here."
        actions={
          <>
            <button type="button" className={`${BTN_BASE} ${BTN_SOFT} ${BTN_SM}`} onClick={markAll} disabled={busyAll || unreadCount === 0}>
              {busyAll ? <Spinner label="" small /> : <Icon name="check" size={15} />} Mark all read
            </button>
            <button type="button" className={`${BTN_BASE} ${BTN_GHOST} ${BTN_SM}`} onClick={clearRead} disabled={clearing || readCount === 0}>
              {clearing ? <Spinner label="" small /> : <Icon name="trash" size={15} />} Clear read
            </button>
          </>
        }
      />

      <section className="relative overflow-hidden flex items-center gap-[16px] p-[20px_22px] max-[560px]:p-[16px] rounded-[26px] mb-[16px] text-[#F9F3EE] [background:radial-gradient(100%_130%_at_86%_12%,rgba(225,154,129,.65),transparent_56%),linear-gradient(135deg,#422B1D_0%,#543726_55%,#2B1C14_100%)] shadow-[0_22px_46px_-28px_rgba(43,28,19,.75)] before:content-[''] before:absolute before:inset-0 before:[background-image:radial-gradient(rgba(255,255,255,.14)_1px,transparent_1px)] before:[background-size:17px_17px] before:opacity-[.35] before:pointer-events-none" aria-label="Unread notifications">
        <div className="relative z-[1] flex-1 min-w-0">
          <small className="inline-flex items-center gap-[5px] text-[10px] font-[760] tracking-[.12em] uppercase text-[#F1D0C4]"><Icon name="bell" size={12} /> Inbox overview</small>
          <b className="block m-[4px_0_3px] text-[clamp(30px,4vw,42px)] font-[800] tracking-[-.04em] leading-none text-white tabular-nums"><AnimatedNumber value={Number(unreadCount || 0)} duration={700} /></b>
          <p className="text-[12px] text-[#EEC7B9] leading-[1.5]">{unreadCount > 0 ? `unread notification${unreadCount === 1 ? '' : 's'} waiting for you — tap one or swipe left to mark it read.` : 'You’re all caught up. New updates about your wallet and robots will appear here.'}</p>
        </div>
        <div className="relative z-[1] w-[128px] h-[110px] max-[560px]:w-[96px] max-[560px]:h-[88px] flex-none grid place-items-center" aria-hidden="true">
          <span className="absolute left-0 top-[8px] w-[50px] h-[36px] rounded-[9px] [background:linear-gradient(140deg,#F6D8A8,#E6A23C)] shadow-[0_8px_18px_-8px_rgba(0,0,0,.45)] [transform:rotate(-12deg)] [animation:ap-float-soft_3.2s_ease-in-out_infinite] before:content-[''] before:absolute before:left-[6px] before:right-[6px] before:top-[6px] before:h-[16px] before:border-x-2 before:border-b-2 before:border-[rgba(90,50,0,.35)] before:[transform:skewY(-2deg)] before:rounded-[2px]" />
          <span className="absolute right-0 bottom-[8px] w-[24px] h-[24px] rounded-full grid place-items-center text-[11px] font-[800] text-[#5A3600] [background:radial-gradient(circle_at_35%_30%,#F2CE8E,#E6A23C)] shadow-[0_6px_12px_-6px_rgba(0,0,0,.5)] [animation:ap-coin_2.6s_ease-in-out_infinite]">₱</span>
          <Robot kind="nova" size={86} glow="#9AFBFF" style={{ width: 86, height: 93 }} className="relative z-[2] [filter:drop-shadow(0_14px_14px_rgba(19,13,9,.45))] [animation:ap-float_3.6s_ease-in-out_infinite] max-[560px]:[transform:scale(.82)]" />
        </div>
      </section>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <Segmented
          ariaLabel="Filter notifications"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'all', label: 'All', count: items.length },
            { id: 'unread', label: 'Unread', count: unreadCount },
            { id: 'read', label: 'Read', count: readCount },
          ]}
        />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="inline-flex items-center gap-[5px] text-[10.5px] text-muted max-[560px]:hidden [&_svg]:[animation:ap-swipe-hint_2s_ease-in-out_infinite]"><Icon name="arrowRight" size={13} /> Swipe left on an unread item to mark it read</span>
          <span className="inline-flex items-center gap-[6px] text-[12px] text-muted"><span className="w-[8px] h-[8px] rounded-full bg-[var(--ap-green)] shadow-[0_0_0_4px_var(--ap-green-soft)] flex-none" /> {unreadCount > 0 ? `${unreadCount} unread` : 'You’re all caught up'}</span>
        </span>
      </div>

      <div className="relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-[var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease] p-[20px] max-[560px]:p-[16px]">
        {filtered.length ? (
          <div className="flex flex-col">
            {filtered.map((n) => {
              const meta = KIND_META[n.kind] || KIND_META.info;
              const active = drag.id === n.id;
              return (
                <button
                  key={n.id} type="button"
                  className={`group relative flex w-full min-w-0 items-center gap-[12px] p-[13px_2px] first:pt-[2px] last:pb-[2px] text-left text-inherit [font:inherit] cursor-pointer border-x-0 border-t-0 border-b [border-bottom-color:color-mix(in_srgb,var(--ap-border)_75%,transparent)] last:border-b-0 [touch-action:pan-y] [transition:transform_.18s_ease,background_.18s_ease] ${n.read ? 'bg-transparent hover:bg-[color-mix(in_srgb,var(--ap-ink)_3%,transparent)]' : 'bg-[color-mix(in_srgb,var(--ap-violet)_4.5%,transparent)]'}${active ? ' [transition:none]! [background:color-mix(in_srgb,var(--ap-green)_9%,transparent)]!' : ''}`}
                  style={active ? { transform: `translateX(${drag.dx}px)`, background: drag.dx < -SWIPE_THRESHOLD ? 'color-mix(in srgb, var(--ap-green) 14%, transparent)' : undefined } : undefined}
                  onClick={() => markOne(n)}
                  onPointerDown={(e) => onPointerDown(e, n)}
                  onPointerMove={onPointerMove}
                  onPointerUp={(e) => onPointerEnd(e, n)}
                  onPointerCancel={(e) => onPointerEnd(e, n)}
                  title={n.read ? undefined : 'Mark as read'}
                >
                  <span className={`${ROW_IC_BASE} ${ROW_IC_TONES[ROW_TONE[meta.tone]] || ROW_IC_TONES.slate}`}><Icon name={meta.icon} size={17} /></span>
                  <span className={`${ROW_TX_BASE} ${n.read ? '[&_b]:font-[650]' : '[&_b]:font-[750]'}`}>
                    <b>{n.title}{!n.read ? <span className="inline-block w-[7px] h-[7px] ml-[6px] rounded-full bg-[var(--ap-violet)] align-middle shadow-[0_0_0_3px_var(--ap-violet-soft)] [animation:ap-soft-pulse_2s_ease-in-out_infinite]" aria-label="Unread" /> : null}</b>
                    {n.body ? <small style={{ whiteSpace: 'normal', lineHeight: 1.5 }}>{n.body}</small> : null}
                    <small style={{ marginTop: 2 }}>{fmtDateTime(n.created_at)} · {timeAgo(n.created_at)}</small>
                  </span>
                  {n.read ? <span className={`${CHIP_BASE} ${CHIP_TONES.slate}`} style={{ height: 22, fontSize: 10 }}>Read</span> : active && drag.dx < -SWIPE_THRESHOLD ? <span className={`${CHIP_BASE} ${CHIP_TONES.ok}`} style={{ height: 22, fontSize: 10 }}><Icon name="check" size={11} /> Read</span> : <span className={`${CHIP_BASE} ${CHIP_TONES.violet}`} style={{ height: 22, fontSize: 10 }}>New</span>}
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="bell"
            title={tab === 'unread' ? 'No unread notifications' : tab === 'read' ? 'No read notifications yet' : 'No notifications yet'}
            text={tab === 'unread' ? 'You’re all caught up. New updates about your wallet and robots will appear here.' : 'When something happens on your account, you’ll see it here.'}
          >
            {tab !== 'all' ? <button type="button" className={`${BTN_BASE} ${BTN_SOFT} ${BTN_SM}`} onClick={() => setTab('all')}>View all notifications</button> : <Link href="/app" className={`${BTN_BASE} ${BTN_PRIMARY} ${BTN_SM}`}>Back to home</Link>}
          </EmptyState>
        )}
      </div>
      <p className={`${MINI_NOTE} mt-[12px]`} style={{ marginTop: 12 }}>Tap an unread notification to mark it as read, or swipe left. Read notifications can be cleared with “Clear read”.</p>
    </div>
  );
}
