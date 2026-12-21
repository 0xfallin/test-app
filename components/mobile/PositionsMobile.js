'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { AnimatedNumber, useApi, useNow } from '../ui.js';
import { peso } from '../../lib/format.js';
import { ROBOT_META, PLAN_CATALOG } from '../../lib/catalog.js';
import { MSVG } from './msvgs.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });

const DAY_MS = 86400000;
const CATALOG_MIN =
  Math.min(...PLAN_CATALOG.map((p) => Number(p.min_amount) || 0)) || 300;
const TABS = [
  ['active', 'Active'],
  ['all', 'All'],
  ['ended', 'Ended'],
];

const clamp01 = (n) => Math.max(0, Math.min(1, n));

/** Original `qW` — whole-hour countdown used by the fleet chips. */
function clock(ms) {
  if (ms <= 0) return '00:00:00';
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(total % 60)}`;
}

/** Original `kL` — signed peso amount. */
function signedPeso(n, decimals = 2) {
  const v = Number(n) || 0;
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${peso(Math.abs(v), { decimals })}`;
}

function planDays(p) {
  return Number(p.plan_days || 200);
}

function extraWait(p) {
  return Number(p.extra_wait_days || 0);
}

/**
 * Original `XQ`, offset for our backend: a position's `active_at` is its hire
 * time, and earning day 0 is paid one day later (plus any extra wait days).
 */
function payoutAt(p, day) {
  return new Date(p.active_at).getTime() + (day + 1 + extraWait(p)) * DAY_MS;
}

/** Original `lJ`: daily percentage rates, falling back to the backend's flat rate. */
function positionRates(p) {
  const days = planDays(p);
  if (Array.isArray(p.rates) && p.rates.length) return p.rates.map(Number);
  const flat = Number(p.total_pct) / days;
  return Array.from({ length: days }, () => flat);
}

/** Original `uq`: plan id → robot kind, with a plan-days fallback. */
function robotKind(p) {
  if (ROBOT_META[p.kind]) return p.kind;
  const days = planDays(p);
  return days <= 7 ? 'sprout' : days <= 15 ? 'volt' : 'titan';
}

/**
 * Original `gZ`, adapted to `positionView` fields.
 *
 * Backend `status` already resolves to 'ended' | 'working' | 'charging':
 * ended → done, charging → wait, working → work. `next_payout_at` supplies the
 * real payout deadline for working robots; charging robots count down to the
 * end of their activation window.
 */
function mapPosition(p, now) {
  const done = !!p.is_complete || !!p.closed_at || p.status === 'ended';
  const activeAt = new Date(p.active_at).getTime();
  const waitUntil = activeAt + (1 + extraWait(p)) * DAY_MS;
  const st = done ? 'done' : p.status === 'charging' ? 'wait' : 'work';
  const nextPayoutMs = p.next_payout_at ? new Date(p.next_payout_at).getTime() : NaN;

  const days = planDays(p);
  const paid = Number(p.earning_day || 0);
  const rates = positionRates(p);
  const nextRate = rates[Math.min(paid, days - 1)] ?? rates[0] ?? 0;
  const principal = Number(p.principal);

  let dueAt = null;
  let dueLabel = '';
  let ring = 0;
  let dayProg = 0;

  if (st === 'wait') {
    dueAt = waitUntil;
    const left = dueAt - now;
    const windowMs = Math.max(1, (1 + extraWait(p)) * DAY_MS);
    ring = clamp01(1 - left / windowMs);
    dueLabel = left > 0
      ? extraWait(p) > 0 ? 'Activates in' : 'First payout in'
      : 'Activating';
  } else if (st === 'work') {
    dueAt = Number.isFinite(nextPayoutMs) ? nextPayoutMs : payoutAt(p, paid);
    const left = dueAt - now;
    dayProg = clamp01(1 - left / DAY_MS);
    ring = clamp01((paid + dayProg) / Math.max(1, days));
    dueLabel = left > 0 ? (paid === 0 ? 'First payout in' : 'Next payout') : 'Paying out';
  }

  return {
    p,
    st,
    kind: robotKind(p),
    N: days,
    paid,
    day: Math.min(paid + 1, days),
    rates,
    nextRate,
    nextEarn: (principal * nextRate) / 100,
    remaining: done
      ? 0
      : rates.slice(paid).reduce((sum, rate) => sum + (principal * rate) / 100, 0),
    earned: Number(p.earned_so_far || 0),
    dueAt,
    dueLabel,
    ring,
    dayProg,
    capBack: payoutAt(p, days - 1),
    lo: Math.min(...rates),
    hi: Math.max(...rates),
  };
}

function Ring({ pct, size, stroke = 7, st, children }) {
  const uid = `flr${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={`fl-ring ${st}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--fa)" />
            <stop offset="1" stopColor="var(--fb)" />
          </linearGradient>
        </defs>
        <circle
          className="fl-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          className="fl-ring-bar"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          stroke={`url(#${uid})`}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{
            strokeDashoffset: circumference * (1 - Math.max(0.001, pct)),
            '--c': circumference,
          }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        {st === 'wait' ? (
          <circle
            className="fl-ring-charge"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={`${0.08 * circumference} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </svg>
      <div className="fl-ring-in">{children}</div>
    </div>
  );
}

function PayoutSegs({ it }) {
  return (
    <div
      className={`fl-segs${it.N > 40 ? ' dense' : ''}`}
      role="img"
      aria-label={`${Math.min(it.paid, it.N)} of ${it.N} payouts made`}
    >
      {Array.from({ length: it.N }, (_, i) => {
        const on = it.st === 'done' || i < it.paid;
        const live = it.st === 'work' && i === it.paid;
        return (
          <i
            key={i}
            className={on ? 'on' : live ? 'live' : ''}
            style={live ? { '--f': it.dayProg } : undefined}
          />
        );
      })}
    </div>
  );
}

function StatusChip({ it, now }) {
  if (it.st === 'done') {
    return (
      <span className="fl-chip done">
        <span aria-hidden="true">✓</span> Run complete
      </span>
    );
  }

  const live = now > 0;
  const left = (it.dueAt ?? (live ? now : 0)) - (live ? now : 0);
  const label = it.st === 'wait'
    ? left > 0 ? 'Starts' : 'Starting'
    : left > 0 ? (it.paid === 0 ? 'First payout' : 'Next') : 'Paying';
  const time = live ? clock(left) : '--:--:--';

  return (
    <span className={`fl-chip ${it.st}`} aria-label={live ? `${it.dueLabel} ${clock(left)}` : it.dueLabel}>
      <i aria-hidden="true" />
      <span className="fl-chip-l">{label}</span>
      <b className="mono">{time}</b>
    </span>
  );
}

function Hangar({ items, now, invested, wallet }) {
  const active = items.filter((it) => it.st !== 'done');
  const working = active.filter((it) => it.st === 'work');
  const earned = items.reduce((sum, it) => sum + it.earned, 0);
  const dailyOutput = working.reduce((sum, it) => sum + it.nextEarn, 0);
  const totalPayouts = active.reduce((sum, it) => sum + it.N, 0);
  const paidPayouts = active.reduce((sum, it) => sum + Math.min(it.paid, it.N), 0);
  const progress = totalPayouts
    ? active.reduce((sum, it) => sum + Math.min(it.N, it.paid + it.dayProg), 0) / totalPayouts
    : 0;
  const mode = working.length ? 'live' : active.length ? 'charge' : 'idle';
  const bays = active.slice(0, 3);

  return (
    <section className={`fl-hangar ${mode}`} aria-label="Hangar summary">
      <div className="fl-lamps" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
      </div>
      <div className="fl-floor" aria-hidden="true" />

      <div className="fl-h-top">
        <span className={`fl-live ${mode}`}>
          <i aria-hidden="true" />
          {mode === 'live' ? 'Hangar live' : mode === 'charge' ? 'Charging up' : 'Hangar idle'}
        </span>
        <span className="fl-h-sub">
          {peso(invested, { decimals: 0 })} working · {peso(wallet, { decimals: 0 })} in wallet
        </span>
      </div>

      <div className="fl-stage">
        {bays.length === 0
          ? [1, 2, 3].map((bay) => (
              <div key={bay} className="fl-bay idle vacant" style={{ '--i': bay - 1 }}>
                <span className="fl-bay-l">Bay {bay}</span>
                <span className="fl-pad" aria-hidden="true" />
              </div>
            ))
          : bays.map((it, i) => {
              const meta = ROBOT_META[it.kind] || ROBOT_META.nova;
              const size = bays.length === 1 ? 104 : 80;
              return (
                <div
                  key={it.p.id}
                  className={`fl-bay ${it.st}${bays.length > 1 && i === 1 ? ' mid' : ''}`}
                  style={{ '--fa': meta.a, '--fb': meta.b, '--i': i }}
                >
                  {it.st === 'work' ? (
                    <span className="fl-coins" aria-hidden="true">
                      <i>₱</i>
                      <i>₱</i>
                      <i>₱</i>
                    </span>
                  ) : null}
                  <Robot
                    kind={it.kind}
                    size={size}
                    sleep={it.st === 'done'}
                    talk
                    glow={meta.glow}
                    style={{ width: size, height: Math.round((size * 260 / 240) * 100) / 100 }}
                  />
                  <span className="fl-pad" aria-hidden="true" />
                </div>
              );
            })}
        {active.length > 3 ? <span className="fl-more">+{active.length - 3}</span> : null}
      </div>

      <div className="fl-stats">
        <div>
          <small>Active</small>
          <AnimatedNumber
            as="b"
            className="mono"
            value={active.length}
            duration={700}
            format={(n) => String(Math.round(n))}
          />
        </div>
        <div>
          <small>Daily output</small>
          <AnimatedNumber
            as="b"
            className="mono gold"
            value={dailyOutput}
            duration={760}
            format={(n) => peso(n, { decimals: dailyOutput >= 1000 ? 0 : 2 })}
          />
        </div>
        <div>
          <small>Total earned</small>
          <AnimatedNumber
            as="b"
            className="mono up"
            value={earned}
            duration={1200}
            format={(n) => signedPeso(n, earned >= 1000 ? 0 : 2)}
          />
        </div>
      </div>

      <div className="fl-prog">
        <div className="fl-prog-h">
          <small>Progress</small>
          <span className="mono">
            {active.length ? (
              <>
                {paidPayouts} of {totalPayouts} payouts ·{' '}
                <AnimatedNumber
                  value={progress * 100}
                  duration={1200}
                  format={(n) => `${Math.round(n)}%`}
                />
              </>
            ) : 'No shift running'}
          </span>
        </div>
        <div
          className="fl-prog-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          aria-label="Fleet progress"
        >
          <i style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </section>
  );
}

function FleetCard({ it, now, i, fresh, onOpen }) {
  const meta = ROBOT_META[it.kind] || ROBOT_META.nova;

  return (
    <button
      type="button"
      id={`fl-${it.p.id}`}
      className={`fl-card ${it.st}${fresh ? ' fresh' : ''}`}
      style={{ '--fa': meta.a, '--fb': meta.b, '--i': i }}
      onClick={onOpen}
      aria-label={`${meta.name} level ${meta.level}, position ${it.p.id}. Open details`}
    >
      {fresh ? <span className="fl-new">New</span> : null}
      {it.p.source === 'reinvest' ? <span className="fl-tag">Reinvest</span> : null}

      <Ring pct={it.ring} size={112} st={it.st}>
        <span className="fl-glow" aria-hidden="true" />
        <Robot
          kind={it.kind}
          size={78}
          sleep={it.st === 'done'}
          talk={false}
          glow={meta.glow}
          style={{ width: 78, height: Math.round((78 * 260 / 240) * 100) / 100 }}
        />
      </Ring>

      <b className="fl-name">
        {meta.name} <span>· L{meta.level}</span>
      </b>

      <div className="fl-day">
        <small className="mono">
          {it.st === 'done'
            ? `DONE · ${it.N} / ${it.N}`
            : it.st === 'wait'
              ? `DAY 0 / ${it.N}`
              : `DAY ${it.day} / ${it.N}`}
        </small>
        <b className={`mono ${it.st === 'done' ? 'up' : 'gold'}`}>
          {it.st === 'done' ? signedPeso(it.earned) : `+${peso(it.nextEarn)}`}
        </b>
      </div>

      <PayoutSegs it={it} />
      <StatusChip it={it} now={now} />
    </button>
  );
}

function EmptyFleet({ kind, onCashIn, onReinvest }) {
  return (
    <div className={`fl-empty ${kind}`}>
      <div className="fl-empty-art">
        <span className="fl-empty-halo" aria-hidden="true" />
        <Robot
          kind={kind === 'resting' ? 'volt' : 'sprout'}
          size={kind === 'ended' ? 84 : 96}
          sleep
          talk
          style={{
            width: kind === 'ended' ? 84 : 96,
            height: Math.round(((kind === 'ended' ? 84 : 96) * 260 / 240) * 100) / 100,
          }}
        />
        <span className="fl-empty-pad" aria-hidden="true" />
      </div>

      {kind === 'none' ? (
        <>
          <h2>You have not activated a bot yet</h2>
          <p>Hire a robot and it pays you every day of its run.</p>
          <div className="fl-empty-act">
            <Link href="/app/bots" className="fl-btn primary">
              Explore bots <span aria-hidden="true">→</span>
            </Link>
            <button type="button" className="fl-btn" onClick={onCashIn}>Cash in</button>
          </div>
        </>
      ) : null}

      {kind === 'resting' ? (
        <>
          <h2>Your whole crew is resting</h2>
          <p>Every shift has finished and all its daily payouts are in your wallet. Put a robot back to work.</p>
          <div className="fl-empty-act">
            <button type="button" className="fl-btn primary" onClick={onReinvest}>↻ Reinvest</button>
            <Link href="/app/bots" className="fl-btn">Explore bots</Link>
          </div>
        </>
      ) : null}

      {kind === 'ended' ? (
        <>
          <h2>No retired robots yet</h2>
          <p>Robots land here when their shift ends, after their last daily payout.</p>
        </>
      ) : null}
    </div>
  );
}

export default function PositionsMobile({ data }) {
  const router = useRouter();
  const tick = useNow(1000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Keep the first server/client render deterministic; only tick once mounted.
  const now = mounted ? tick : 0;

  const { data: settingsData } = useApi('/api/settings');
  const minDeposit = Number(settingsData?.settings?.min_deposit) || CATALOG_MIN;
  const positions = data?.positions || [];
  const wallet = Number(data?.balance || 0);

  const [tab, setTab] = useState('active');
  const [sub, setSub] = useState('any');
  const [fresh, setFresh] = useState(null);
  const scrollRaf = useRef(null);

  const items = useMemo(() => positions.map((p) => mapPosition(p, now)), [positions, now]);
  const activeItems = items.filter((it) => it.st !== 'done');
  const doneItems = items.filter((it) => it.st === 'done');
  const workCount = activeItems.filter((it) => it.st === 'work').length;
  const waitCount = activeItems.length - workCount;
  const counts = { active: activeItems.length, all: items.length, ended: doneItems.length };
  const shown = tab === 'ended'
    ? doneItems
    : tab === 'all'
      ? items
      : activeItems.filter((it) => sub === 'any' || it.st === sub);
  const tabIndex = Math.max(0, TABS.findIndex(([id]) => id === tab));
  const invested = activeItems.reduce((sum, it) => sum + Number(it.p.principal), 0);

  // Original `?new=<id>` flow: highlight the freshly hired robot and clear the URL.
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get('new'));
    if (id) {
      setFresh(id);
      window.history.replaceState(null, '', '/app/positions');
    }
  }, []);

  useEffect(() => {
    if (!fresh || !positions.some((p) => p.id === fresh)) return undefined;
    let cancelled = false;
    cancelAnimationFrame(scrollRaf.current);
    scrollRaf.current = requestAnimationFrame(() => {
      scrollRaf.current = null;
      if (cancelled) return;
      document.getElementById(`fl-${fresh}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    const timer = setTimeout(() => {
      if (!cancelled) setFresh(null);
    }, 6000);
    return () => {
      cancelled = true;
      cancelAnimationFrame(scrollRaf.current);
      scrollRaf.current = null;
      clearTimeout(timer);
    };
  }, [fresh, positions]);

  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push('/app');
  }

  const goHire = () => router.push('/app/bots');
  const emptyKind = tab === 'ended'
    ? 'ended'
    : items.length === 0
      ? 'none'
      : tab === 'active'
        ? 'resting'
        : 'none';

  return (
    <div className="dash fl">
      <header className="fl-head">
        <button type="button" className="fl-icon" aria-label="Go back" onClick={goBack}>
          <span className="msvg" {...raw(MSVG.positions[0])} />
        </button>
        <h1>My fleet</h1>
        <button
          type="button"
          className="fl-icon add"
          aria-label="Hire a robot (cash in)"
          onClick={goHire}
        >
          <span className="msvg" {...raw(MSVG.positions[1])} />
        </button>
      </header>

      <Hangar items={items} now={now} invested={invested} wallet={wallet} />

      <div className="fl-seg" role="tablist" aria-label="Filter robots" style={{ '--ti': tabIndex }}>
        <span className="fl-seg-thumb" aria-hidden="true" />
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'on' : ''}
            onClick={() => {
              setTab(id);
              setSub('any');
            }}
          >
            {label}
            <span className="mono">{counts[id]}</span>
          </button>
        ))}
      </div>

      {tab === 'active' && workCount > 0 && waitCount > 0 ? (
        <div className="fl-subs" role="group" aria-label="Active robots">
          {[
            ['any', 'All', activeItems.length],
            ['work', 'Earning', workCount],
            ['wait', 'Charging', waitCount],
          ].map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              className={sub === id ? 'on' : ''}
              aria-pressed={sub === id}
              onClick={() => setSub(id)}
            >
              {label} <span>{count}</span>
            </button>
          ))}
        </div>
      ) : null}

      {shown.length === 0 ? (
        <EmptyFleet
          kind={emptyKind}
          onCashIn={() => router.push('/app/topup')}
          onReinvest={goHire}
        />
      ) : (
        <div className="fl-grid" key={tab + sub}>
          {shown.map((it, i) => (
            <FleetCard
              key={it.p.id}
              it={it}
              now={now}
              i={i}
              fresh={fresh === it.p.id}
              onOpen={() => router.push(`/app/positions/${it.p.id}`)}
            />
          ))}

          {tab !== 'ended' ? (
            <button
              type="button"
              className="fl-card fl-hire"
              style={{ '--i': shown.length }}
              onClick={goHire}
            >
              <span className="fl-hire-plus" aria-hidden="true">＋</span>
              <b>Hire another robot</b>
              <small>From {peso(minDeposit, { decimals: 0 })} · paid every day of its run</small>
              <span className="fl-btn primary sm">Cash in →</span>
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}
