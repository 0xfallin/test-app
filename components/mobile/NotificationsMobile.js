'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { api, toast, publishNotifications, reducedMotion, ErrorBox } from '../ui.js';
import { ROBOT_META } from '../../lib/catalog.js';
import { peso } from '../../lib/format.js';
import { MSVG } from './msvgs.js';
import NotificationArt from './NotificationArt.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
const Msvg = ({ html, className = '' }) => (
  <span className={className} aria-hidden="true" {...raw(html)} />
);

const MANILA = 'Asia/Manila';
const DAY_MS = 86400000;

const CATS = [
  { key: 'announcement', label: 'Announcement' },
  { key: 'bot', label: 'Bot output' },
  { key: 'complete', label: 'Run complete' },
  { key: 'activation', label: 'Activation' },
  { key: 'topup', label: 'Top-up' },
  { key: 'withdrawal', label: 'Withdrawal' },
  { key: 'team', label: 'Team' },
  { key: 'capsule', label: 'Lucky capsules' },
  { key: 'checkin', label: 'Check-in' },
  { key: 'giftcode', label: 'Gift code' },
  { key: 'bonus', label: 'Bonus' },
];

const CAT_BY_KEY = Object.fromEntries(CATS.map((c) => [c.key, c]));

const KIND_TO_CAT = {
  announcement: 'announcement',
  info: 'announcement',
  bot: 'bot',
  earning: 'bot',
  complete: 'complete',
  activation: 'activation',
  topup: 'topup',
  withdrawal: 'withdrawal',
  team: 'team',
  referral: 'team',
  capsule: 'capsule',
  checkin: 'checkin',
  giftcode: 'giftcode',
  bonus: 'bonus',
};

const dayKey = (value) => new Date(value).toLocaleDateString('en-CA', { timeZone: MANILA });

const fmtFull = (value) =>
  new Date(value).toLocaleString('en-PH', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: MANILA,
  });

function relativeTime(value, now) {
  const seconds = Math.max(0, (now - new Date(value)) / 1000);
  const days = Math.round(
    (new Date(dayKey(now) + 'T00:00:00Z') - new Date(dayKey(value) + 'T00:00:00Z')) / DAY_MS
  );
  if (days <= 0) {
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    return `${Math.floor(seconds / 3600)} h ago`;
  }
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} d ago`;
  return new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', timeZone: MANILA });
}

function dayLabel(key, today, yesterday) {
  if (key === today) return 'Today';
  if (key === yesterday) return 'Yesterday';
  const opts = { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' };
  if (key.slice(0, 4) !== today.slice(0, 4)) opts.year = 'numeric';
  return new Date(key + 'T12:00:00Z').toLocaleDateString('en-PH', opts);
}

function splitBody(text) {
  const full = String(text || '').trim();
  if (!full) return { body: '', note: undefined };
  // Keep the first sentence in the row and surface the rest as detail text,
  // mirroring the original inbox's summary + note treatment without losing
  // any information from the backend body.
  const split = full.match(/^(.+?[.!?])\s+([\s\S]+)$/);
  if (split) return { body: split[1], note: split[2] };
  return { body: full, note: undefined };
}

function inferTone(cat, title, body, sign) {
  const text = `${title} ${body}`;
  if (cat === 'withdrawal') {
    if (/declin|fail|reject|unsuccess|cancel/i.test(text)) return 'down';
    if (/paid|sent|complete|success/i.test(text)) return 'up';
    return 'info';
  }
  if (cat === 'topup') return 'info';
  if (cat === 'announcement' || cat === 'activation') {
    if (sign === '-') return 'down';
    if (sign === '+') return 'up';
    return 'info';
  }
  return 'up';
}

function routeFor(cat, bot) {
  switch (cat) {
    case 'bot':
    case 'activation':
      return '/app/positions';
    case 'complete':
      return bot ? `/app/bots/${bot}` : '/app/positions';
    case 'team':
      return '/app/referral';
    case 'withdrawal':
    case 'topup':
      return '/app/activity';
    case 'checkin':
      return '/app/checkin';
    case 'capsule':
      return '/app/capsules';
    case 'giftcode':
      return '/app/giftcode';
    case 'bonus':
      return '/app/bots';
    default:
      return null;
  }
}

function ctaFor(cat, bot, title) {
  const meta = bot ? ROBOT_META[bot] : null;
  switch (cat) {
    case 'bot':
    case 'activation':
      return 'See my robots';
    case 'complete':
      return meta ? `Hire ${meta.name} again` : 'See my robots';
    case 'team':
      return /goal/i.test(title) ? 'Open team goals' : 'Open my team';
    case 'withdrawal':
    case 'topup':
      return 'View activity';
    case 'checkin':
      return 'Open check-in';
    case 'capsule':
      return 'Spin again';
    case 'giftcode':
      return 'Redeem another';
    case 'bonus':
      return 'Hire a robot';
    default:
      return null;
  }
}

function normalizeItem(n) {
  const kind = String(n.kind || 'info');
  const cat = KIND_TO_CAT[kind] || 'announcement';
  const title = n.title || CAT_BY_KEY[cat]?.label || 'Notification';
  const fullBody = String(n.body || '').trim();

  const amountMatch = fullBody.match(/([+-])?\s*₱\s*([\d,]+(?:\.\d+)?)/);
  const amount = amountMatch ? Number(amountMatch[2].replace(/,/g, '')) : undefined;
  const sign = amountMatch?.[1] || '';

  const botMatch = `${title} ${fullBody}`.match(/\b(sprout|radar|zippy|forge|volt|nova|titan|admiral)\b/i);
  const bot = botMatch ? botMatch[1].toLowerCase() : null;

  const tone = inferTone(cat, title, fullBody, sign);
  const { body, note } = splitBody(fullBody);

  let tag = CAT_BY_KEY[cat]?.label || 'Update';
  if (cat === 'team' && /goal/i.test(title)) tag = 'Team goal';
  if (cat === 'announcement' && kind === 'info') tag = 'Update';

  return {
    id: n.id,
    at: n.created_at,
    cat,
    tag,
    title,
    body,
    note,
    amount,
    tone,
    bot,
    href: routeFor(cat, bot),
    cta: ctaFor(cat, bot, title),
    read: !!n.read,
    read_at: n.read_at,
  };
}

function Odometer({ value }) {
  const lengthRef = useRef(1);
  lengthRef.current = Math.max(lengthRef.current, String(value).length);
  const digits = String(value).padStart(lengthRef.current, '0').split('').map(Number);
  return (
    <span className="inb-odo" aria-hidden="true">
      {digits.map((digit, i) => (
        <span
          key={digits.length - i}
          className={'inb-odo-c' + (i < digits.length - String(value).length ? ' lead' : '')}
        >
          <span className="inb-odo-s" style={{ transform: `translateY(-${10 * digit}%)` }}>
            {Array.from({ length: 10 }, (_, d) => <span key={d}>{d}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}

function Envelope({ open, mood }) {
  return (
    <div className={'inb-env' + (open ? ' open' : '')} aria-hidden="true">
      <span className="inb-env-glow" />
      <span className="inb-env-bot">
        <Robot kind="sprout" size={74} glow="#9AFBFF" sleep={mood === 'sleep'} />
      </span>
      <span style={{ display: 'contents' }} {...raw(MSVG.notifications[3])} />
      <span className="inb-env-spark s1" />
      <span className="inb-env-spark s2" />
      <span className="inb-env-spark s3" />
    </div>
  );
}

function Skeleton() {
  return (
    <div className="inb-sk" aria-busy="true" aria-label="Loading messages">
      <span className="inb-sk-h" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="inb-sk-card" style={{ '--i': i }}>
          <span className="c" />
          <span className="l">
            <i />
            <i />
            <i />
          </span>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="inb-zero">
      <span className="inb-zero-bot" aria-hidden="true">
        <Robot kind="sprout" size={132} sleep />
        <i className="z1">z</i>
        <i className="z2">z</i>
        <i className="z3">z</i>
      </span>
      <h3>No messages yet</h3>
      <p>Bot output, top-ups, withdrawals and rewards will show up here the moment they happen.</p>
      <Link href="/app/bots" className="inb-go solid">Hire your first robot</Link>
    </div>
  );
}

function Row({ it, unread, open, sweep, i, now, onToggle, onRead }) {
  const liRef = useRef(null);
  const cardRef = useRef(null);
  const dragRef = useRef(null);
  const movedRef = useRef(false);
  const bot = it.bot ? ROBOT_META[it.bot] : null;

  const endDrag = (e) => {
    const drag = dragRef.current;
    const el = cardRef.current;
    dragRef.current = null;
    if (!drag || !el) return;
    if (drag.drag) {
      try {
        if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId);
      } catch {}
      el.classList.remove('drag');
      el.style.transform = '';
      liRef.current?.style.setProperty('--rv', '0');
      liRef.current?.classList.remove('armed');
      if (drag.tx < -72 && unread) onRead();
    }
  };

  return (
    <li
      ref={liRef}
      className={'inb-row' + (sweep !== null ? ' sweep' : '')}
      style={{ '--i': Math.min(i, 12), '--sw': sweep ?? 0 }}
    >
      <div className="inb-under" aria-hidden="true">
        <span className="inb-under-ic">
          <Msvg html={MSVG.notifications[7]} />
        </span>
        <b>{unread ? 'Mark read' : 'Already read'}</b>
      </div>
      <article
        ref={cardRef}
        data-cat={it.cat}
        data-tone={it.tone}
        className={'inb-card' + (unread ? ' unread' : '') + (open ? ' open' : '')}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          if (e.target.closest?.('.inb-tick, .inb-x a, .inb-x button')) return;
          dragRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId, drag: false, tx: 0 };
          movedRef.current = false;
        }}
        onPointerMove={(e) => {
          const drag = dragRef.current;
          const el = cardRef.current;
          if (!drag || !el || e.pointerId !== drag.id) return;
          const dx = e.clientX - drag.x;
          const dy = e.clientY - drag.y;
          if (!drag.drag) {
            if (Math.abs(dx) > 8 && Math.abs(dx) > 1.3 * Math.abs(dy)) {
              drag.drag = true;
              movedRef.current = true;
              try { el.setPointerCapture(drag.id); } catch {}
              el.classList.add('drag');
            } else if (Math.abs(dy) > 10) {
              dragRef.current = null;
            }
            return;
          }
          const tx = dx < 0 ? (dx > -112 ? dx : -112 + (dx + 112) * 0.25) : 0.12 * dx;
          drag.tx = tx;
          el.style.transform = `translate3d(${tx}px,0,0)`;
          liRef.current?.style.setProperty('--rv', String(Math.min(1, Math.max(0, -tx / 84))));
          liRef.current?.classList.toggle('armed', tx < -72);
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (movedRef.current) {
            e.stopPropagation();
            e.preventDefault();
            movedRef.current = false;
          }
        }}
      >
        <span className="inb-bar" aria-hidden="true" />
        <button
          type="button"
          className="inb-main"
          aria-expanded={open}
          onClick={onToggle}
        >
          <span className="inb-ic">
            <NotificationArt kind={it.cat} tone={it.tone} size={36} />
          </span>
          <span className="inb-txt">
            <span className="inb-meta">
              <em className="inb-tag">{it.tag}</em>
              <time dateTime={it.at} title={fmtFull(it.at)}>{relativeTime(it.at, now)}</time>
              <i className="inb-dot" aria-hidden="true" />
              {unread ? <span className="inb-sr">Unread.</span> : null}
            </span>
            <b className="inb-title">{it.title}</b>
            <span className="inb-body">{it.body}</span>
          </span>
          <span className="inb-chev" aria-hidden="true">
            <Msvg html={MSVG.notifications[9]} />
          </span>
        </button>
        <button
          type="button"
          className="inb-tick"
          onClick={(e) => { e.stopPropagation(); onRead(); }}
          aria-label={`Mark "${it.title}" as read`}
          tabIndex={unread ? 0 : -1}
          aria-hidden={!unread}
        >
          <Msvg html={MSVG.notifications[10]} />
        </button>
        <div className="inb-x" aria-hidden={!open}>
          <div className="inb-x-in">
            <dl>
              <div>
                <dt>Received</dt>
                <dd>{fmtFull(it.at)}</dd>
              </div>
              {it.amount != null ? (
                <div>
                  <dt>Amount</dt>
                  <dd className={`amt ${it.tone}`}>{it.tone === 'up' ? '+' : ''}{peso(it.amount)}</dd>
                </div>
              ) : null}
              {bot ? (
                <div>
                  <dt>Robot</dt>
                  <dd>{bot.name} · L{bot.level} <small>{bot.tier}</small></dd>
                </div>
              ) : null}
            </dl>
            {it.note ? <p className="inb-note">{it.note}</p> : null}
            {it.href ? (
              <Link href={it.href} className="inb-go" tabIndex={open ? 0 : -1}>
                {it.cta || 'Open'}
                <Msvg html={MSVG.notifications[11]} />
              </Link>
            ) : null}
          </div>
        </div>
      </article>
    </li>
  );
}

export default function NotificationsMobile({ data, error, reload, setData }) {
  const router = useRouter();
  const [cat, setCat] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [sweep, setSweep] = useState(false);
  const [count, setCount] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [coarse, setCoarse] = useState(true);
  const [pill, setPill] = useState(null);
  const chipsRef = useRef(null);
  const sweepTimer = useRef(null);
  const pendingReads = useRef(new Set());
  const markingAll = useRef(false);

  const items = useMemo(() => (data?.notifications || []).map(normalizeItem), [data?.notifications]);
  const unread = data?.unread ?? items.filter((n) => !n.read).length;

  useEffect(() => {
    setCoarse(window.matchMedia('(pointer: coarse)').matches);
    const iv = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => () => {
    if (sweepTimer.current) clearTimeout(sweepTimer.current);
  }, []);

  useEffect(() => {
    if (!data) return;
    const delay = count === 0 && !sweep ? 350 : 0;
    const timer = setTimeout(() => setCount(sweep ? 0 : unread), delay);
    return () => clearTimeout(timer);
  }, [data, unread, sweep, count]);

  const counts = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      const entry = map.get(item.cat) || { n: 0, u: 0 };
      entry.n += 1;
      if (!item.read) entry.u += 1;
      map.set(item.cat, entry);
    }
    return map;
  }, [items]);

  const chips = useMemo(
    () => [{ key: 'all', label: 'All' }, ...CATS.filter((c) => counts.has(c.key))],
    [counts]
  );

  useEffect(() => {
    if (cat !== 'all' && data && !counts.has(cat)) setCat('all');
  }, [cat, counts, data]);

  const filtered = useMemo(
    () => items.filter((item) => cat === 'all' || item.cat === cat),
    [items, cat]
  );

  const groups = useMemo(() => {
    const today = dayKey(now);
    const yesterday = dayKey(now - DAY_MS);
    const out = [];
    for (const item of filtered) {
      const key = dayKey(item.at);
      const last = out[out.length - 1];
      if (last && last.k === key) last.rows.push(item);
      else out.push({ k: key, label: dayLabel(key, today, yesterday), rows: [item] });
    }
    return out;
  }, [filtered, now]);

  useLayoutEffect(() => {
    const el = chipsRef.current;
    const active = el?.querySelector('[aria-pressed="true"]');
    if (!el || !active) {
      setPill(null);
      return;
    }
    const measure = () => setPill({ x: active.offsetLeft, y: active.offsetTop, w: active.offsetWidth });
    measure();
    const left = active.offsetLeft - el.clientWidth / 2 + active.offsetWidth / 2;
    try {
      el.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' });
    } catch {}
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }
    return () => observer?.disconnect();
  }, [cat, chips.length]);

  async function markOne(n) {
    if (!n || n.read || pendingReads.current.has(n.id)) return;
    pendingReads.current.add(n.id);
    setData((prev) => {
      if (!prev) return prev;
      const notifications = (prev.notifications || []).map((x) =>
        x.id === n.id && !x.read ? { ...x, read: true, read_at: x.read_at || new Date().toISOString() } : x
      );
      const base = Number(prev.unread);
      const nextUnread = Number.isFinite(base) ? Math.max(0, base - 1) : notifications.filter((x) => !x.read).length;
      return { ...prev, unread: nextUnread, notifications };
    });
    try {
      await api('/api/notifications', { method: 'PATCH', body: { ids: [n.id] } });
      publishNotifications();
    } catch (err) {
      toast(err.message || 'Could not mark as read.', 'error');
      await reload({ silent: true });
      publishNotifications();
    } finally {
      pendingReads.current.delete(n.id);
    }
  }

  async function markAllNow() {
    const stamp = new Date().toISOString();
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        unread: 0,
        notifications: (prev.notifications || []).map((x) => ({ ...x, read: true, read_at: x.read_at || stamp })),
      };
    });
    try {
      await api('/api/notifications', { method: 'PATCH', body: {} });
      publishNotifications();
    } catch (err) {
      toast(err.message || 'Could not update notifications.', 'error');
      await reload({ silent: true });
      publishNotifications();
    } finally {
      markingAll.current = false;
      setSweep(false);
    }
  }

  function markAll() {
    if (!unread || sweep || markingAll.current) return;
    markingAll.current = true;
    if (reducedMotion()) {
      markAllNow();
      return;
    }
    setSweep(true);
    sweepTimer.current = setTimeout(() => {
      sweepTimer.current = null;
      markAllNow();
    }, 900);
  }

  const openEnv = !!data && count > 0;
  let sweepIndex = 0;

  return (
    <div className="dash inb">
      <header className="inb-head">
        <button
          type="button"
          className="inb-back"
          aria-label="Go back"
          onClick={() => (window.history.length > 1 ? router.back() : router.push('/app'))}
        >
          <Msvg html={MSVG.notifications[0]} />
        </button>
        <h1>Notifications</h1>
      </header>

      <section className={'inb-hero' + (openEnv ? ' has' : '')} aria-labelledby="inb-hero-t">
        <span className="inb-hero-orb a" aria-hidden="true" />
        <span className="inb-hero-orb b" aria-hidden="true" />
        <div className="inb-hero-l">
          <span className="inb-eye">Inbox</span>
          <h2 id="inb-hero-t" className="inb-count" aria-live="polite">
            <span className="inb-sr">
              {!data ? 'Loading' : `${unread} unread ${unread === 1 ? 'message' : 'messages'}`}
            </span>
            <Odometer value={count} />
            <span className="inb-count-t" aria-hidden="true">
              unread {count === 1 ? 'message' : 'messages'}
            </span>
          </h2>
          <p className="inb-sub">
            {!data
              ? 'Checking your mailbox…'
              : unread
                ? 'Fresh from your robots and your wallet.'
                : "You're all caught up. Nice!"}
          </p>
          <button
            type="button"
            className={'inb-all' + (sweep ? ' go' : '')}
            onClick={markAll}
            disabled={!unread || sweep}
          >
            <span className="inb-all-ic">
              <Msvg html={MSVG.notifications[1]} />
            </span>
            {sweep ? 'Marking…' : 'Mark all as read'}
          </button>
        </div>
        <Envelope open={openEnv} mood={!data || unread || sweep ? 'happy' : 'sleep'} />
      </section>

      {error && !data ? (
        <div style={{ marginTop: 16 }}>
          <ErrorBox message={error} onRetry={reload} />
        </div>
      ) : !data ? (
        <Skeleton />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="inb-chips-wrap">
            <div className="inb-chips" ref={chipsRef} role="toolbar" aria-label="Filter messages">
              <span
                className="inb-pill"
                aria-hidden="true"
                style={pill
                  ? { transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, opacity: 1 }
                  : { opacity: 0 }}
              />
              {chips.map((chip) => {
                const n = sweep
                  ? 0
                  : chip.key === 'all'
                    ? unread
                    : counts.get(chip.key)?.u || 0;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={cat === chip.key}
                    className="inb-chip"
                    data-cat={chip.key}
                    onClick={() => { setCat(chip.key); setOpenId(null); }}
                  >
                    <span className="inb-chip-ic">
                      <NotificationArt kind={chip.key} size={22} />
                    </span>
                    {chip.label}
                    {n > 0 ? <i>{n > 99 ? '99+' : n}</i> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="inb-list" key={cat}>
            {groups.map((group) => (
              <section key={group.k} className="inb-day" aria-label={group.label}>
                <h3 className="inb-day-h"><span>{group.label}</span></h3>
                <ul>
                  {group.rows.map((it, i) => {
                    const isUnread = !it.read;
                    return (
                      <Row
                        key={it.id}
                        it={it}
                        i={i}
                        now={now}
                        unread={isUnread && !sweep}
                        open={openId === it.id}
                        sweep={sweep && isUnread ? sweepIndex++ : null}
                        onToggle={() => {
                          setOpenId((prev) => (prev === it.id ? null : it.id));
                          if (isUnread) markOne(it);
                        }}
                        onRead={() => markOne(it)}
                      />
                    );
                  })}
                </ul>
              </section>
            ))}
            <p className="inb-hint">
              <Msvg html={MSVG.notifications[13]} />
              {coarse
                ? 'Swipe a message to the left to mark it as read'
                : 'Swipe a message to the left, or use its ✓ button, to mark it as read'}
            </p>
            <p className="inb-end"><span />All loaded<span /></p>
          </div>
        </>
      )}
    </div>
  );
}
