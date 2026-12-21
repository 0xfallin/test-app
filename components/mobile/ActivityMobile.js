'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { useApi, ErrorBox, reducedMotion } from '../ui.js';
import EmotradexLoader from '../EmotradexLoader.js';
import { peso } from '../../lib/format.js';
import { MSVG } from './msvgs.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
const Msvg = ({ html, className = '' }) => (
  <span className={`msvg${className ? ` ${className}` : ''}`} aria-hidden="true" {...raw(html)} />
);

const DAY_MS = 86400000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Included in the mobile ledger. Source order matches the live rail.
const CATS = [
  { id: 'all', label: 'All', color: '#8B5CF6', icon: 3, kinds: null },
  { id: 'topup', label: 'Top-ups', color: '#8B5CF6', icon: 4, kinds: ['deposit'] },
  { id: 'withdraw', label: 'Withdrawals', color: '#3BB6FF', icon: 5, kinds: ['withdrawal', 'withdrawal_return'] },
  { id: 'purchase', label: 'Purchases', color: '#FF6FB0', icon: 6, kinds: ['purchase'] },
  { id: 'output', label: 'Output', color: '#22C38A', icon: 7, kinds: ['earning', 'capital_return'] },
  { id: 'commission', label: 'Commissions', color: '#8B5CF6', icon: 8, kinds: ['referral_commission'] },
  { id: 'teambonus', label: 'Team bonus', color: '#F5A300', icon: 9, kinds: ['team_goal'] },
  { id: 'bonus', label: 'Bonus', color: '#FF6FB0', icon: 10, kinds: ['welcome_bonus', 'adjust'] },
  { id: 'capsule', label: 'Lucky capsules', color: '#FF6FB0', icon: 11, kinds: ['capsule'] },
  { id: 'gift', label: 'Gift code', color: '#3BB6FF', icon: 12, kinds: ['gift_code'] },
  { id: 'checkin', label: 'Check-in', color: '#22C38A', icon: 13, kinds: ['checkin'] },
  { id: 'capital', label: 'Capital', color: '#8E9BC8', icon: 14, kinds: ['capital_return'] },
];

const CAT_ALIASES = {
  all: 'all',
  topup: 'topup', 'top-up': 'topup', topups: 'topup', 'top-ups': 'topup', deposit: 'topup',
  withdraw: 'withdraw', withdrawal: 'withdraw', withdrawals: 'withdraw',
  purchase: 'purchase', purchases: 'purchase',
  output: 'output', earning: 'output', earnings: 'output',
  commission: 'commission', commissions: 'commission',
  teambonus: 'teambonus', team_bonus: 'teambonus', 'team-bonus': 'teambonus', teamgoal: 'teambonus', team_goal: 'teambonus',
  bonus: 'bonus', perks: 'bonus', perk: 'bonus',
  capsule: 'capsule', capsules: 'capsule', luckycapsules: 'capsule',
  gift: 'gift', giftcode: 'gift', gift_code: 'gift', 'gift-code': 'gift',
  checkin: 'checkin', 'check-in': 'checkin', check_in: 'checkin',
  capital: 'capital',
};

const CAT_BY_ID = Object.fromEntries(CATS.map((c) => [c.id, c]));

// Kinds that count towards the hero's "earned" chart.
const SERIES_KINDS = {
  bots: ['earning'],
  team: ['referral_commission', 'team_goal'],
  perks: ['welcome_bonus', 'checkin', 'capsule', 'gift_code', 'adjust'],
};
const SERIES_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'bots', label: 'Bots' },
  { id: 'team', label: 'Team' },
  { id: 'perks', label: 'Perks' },
];
const RANGE_OPTIONS = [7, 14, 30];

const TX_TONE = {
  deposit: 'sky',
  withdrawal: 'rose',
  withdrawal_return: 'rose',
  purchase: 'vio',
  earning: 'mint',
  capital_return: 'slate',
  referral_commission: 'gold',
  team_goal: 'gold',
  welcome_bonus: 'pink',
  checkin: 'mint',
  capsule: 'pink',
  gift_code: 'sky',
  adjust: 'slate',
};

const TX_LABEL = {
  deposit: 'Top-up',
  withdrawal: 'Withdrawal',
  withdrawal_return: 'Withdrawal returned',
  purchase: 'Robot purchase',
  earning: 'Robot output',
  capital_return: 'Capital back',
  referral_commission: 'Team commission',
  team_goal: 'Team goal reward',
  welcome_bonus: 'Welcome bonus',
  checkin: 'Daily check-in',
  capsule: 'Lucky capsule',
  gift_code: 'Gift code',
  adjust: 'Adjustment',
};

const TX_CAT = {
  deposit: 'topup',
  withdrawal: 'withdraw',
  withdrawal_return: 'withdraw',
  purchase: 'purchase',
  earning: 'output',
  capital_return: 'capital',
  referral_commission: 'commission',
  team_goal: 'teambonus',
  welcome_bonus: 'bonus',
  adjust: 'bonus',
  capsule: 'capsule',
  gift_code: 'gift',
  checkin: 'checkin',
};

const PERK_KINDS = new Set(['welcome_bonus', 'checkin', 'capsule', 'gift_code', 'adjust']);

function manilaDay(d = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  } catch {
    return new Date(d).toISOString().slice(0, 10);
  }
}

function manilaTime(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
  } catch {
    return '—';
  }
}

function dayLabel(day) {
  const [, m, d] = String(day || '').split('-').map(Number);
  if (!m || !d) return day || '';
  return `${MONTHS[m - 1]} ${d}`;
}

function fmtPlus(v) {
  const n = Number(v) || 0;
  return `${n < 0 ? '−' : '+'}${peso(Math.abs(n))}`;
}

function fmtChart(v) {
  const n = Number(v) || 0;
  return n === 0 ? peso(0) : fmtPlus(n);
}

function normalizeCat(rawCat) {
  const key = String(rawCat || 'all').toLowerCase().trim();
  return CAT_BY_ID[CAT_ALIASES[key]] ? CAT_ALIASES[key] : 'all';
}

function buildDays(n) {
  const now = Date.now();
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    out.push({ day: manilaDay(new Date(now - i * DAY_MS)), offset: i });
  }
  return out;
}

function countFor(cat, items) {
  if (cat.id === 'all') return items.length;
  return items.filter((tx) => cat.kinds.includes(tx.kind)).length;
}

function rowIcon(tx) {
  if (PERK_KINDS.has(tx.kind)) return MSVG.activity[19];
  const cat = CAT_BY_ID[TX_CAT[tx.kind]];
  return MSVG.activity[cat ? cat.icon : 3];
}

export default function ActivityMobile({ initialCat = 'all', initialSeries = 'all' }) {
  const router = useRouter();
  const { data, loading, error, reload } = useApi('/api/activity?cat=all&limit=300');

  const [cat, setCat] = useState(() => normalizeCat(initialCat));
  const [rangeDays, setRangeDays] = useState(14);
  const [series, setSeries] = useState(() => (SERIES_KINDS[initialSeries] ? initialSeries : 'all'));
  const [query, setQuery] = useState('');
  const [listPeriod, setListPeriod] = useState(0);
  const [selIdx, setSelIdx] = useState(null);
  const [ind, setInd] = useState({ x: 14, w: 88 });

  const railRef = useRef(null);
  const indRef = useRef(null);
  const catRefs = useRef({});
  const searchRef = useRef(null);

  // Deep-link params may arrive after hydration (e.g. client navigation).
  useEffect(() => {
    if (initialCat != null) setCat(normalizeCat(initialCat));
  }, [initialCat]);
  useEffect(() => {
    if (initialSeries != null) setSeries(SERIES_KINDS[initialSeries] ? initialSeries : 'all');
  }, [initialSeries]);

  // Measure the sliding category indicator.
  useLayoutEffect(() => {
    function measure() {
      const el = catRefs.current[cat];
      if (!el) return;
      const x = el.offsetLeft;
      const w = el.offsetWidth;
      setInd((prev) => (prev.x === x && prev.w === w ? prev : { x, w }));
      const rail = railRef.current;
      if (rail) {
        const c = CAT_BY_ID[cat];
        if (c) rail.style.setProperty('--sel', c.color);
      }
    }
    measure();
    const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(measure) : null;
    window.addEventListener('resize', measure);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [cat, loading, data]);

  const items = data?.items || [];
  const activeCat = CAT_BY_ID[cat] || CATS[0];

  const todayKey = manilaDay();
  const yesterdayKey = manilaDay(new Date(Date.now() - DAY_MS));
  const now = new Date();
  const thisYear = now.getFullYear();

  // --- Hero chart buckets ---
  const days = useMemo(() => buildDays(rangeDays), [rangeDays]);

  const buckets = useMemo(() => {
    const dayMeta = days.map(({ day }) => ({ day, bots: 0, team: 0, perks: 0, total: 0 }));
    const idx = new Map(days.map(({ day }, i) => [day, i]));
    for (const tx of items) {
      const kind = tx.kind;
      const isBots = SERIES_KINDS.bots.includes(kind);
      const isTeam = SERIES_KINDS.team.includes(kind);
      const isPerks = SERIES_KINDS.perks.includes(kind);
      if (!isBots && !isTeam && !isPerks) continue;
      const amt = Number(tx.amount) || 0;
      if (amt <= 0) continue;
      const key = manilaDay(new Date(tx.created_at));
      const i = idx.get(key);
      if (i == null) continue;
      if (isBots) dayMeta[i].bots += amt;
      else if (isTeam) dayMeta[i].team += amt;
      else if (isPerks) dayMeta[i].perks += amt;
    }
    return dayMeta.map((b) => {
      const total = series === 'all' ? b.bots + b.team + b.perks : b[series];
      return { ...b, total };
    });
  }, [items, days, series]);

  const rangeTotal = buckets.reduce((s, b) => s + b.total, 0);
  const rangeMax = Math.max(0, ...buckets.map((b) => b.total));
  const rangeAvg = rangeDays ? rangeTotal / rangeDays : 0;
  const avgH = rangeMax > 0 ? rangeAvg / rangeMax : 0;
  const nDays = buckets.length;
  const midIdx = Math.floor((nDays - 1) / 2);

  // Money in / out across the selected hero period.
  let moneyIn = 0;
  let moneyOut = 0;
  {
    const daySet = new Set(days.map((d) => d.day));
    for (const tx of items) {
      if (!daySet.has(manilaDay(new Date(tx.created_at)))) continue;
      const amt = Number(tx.amount) || 0;
      if (tx.kind === 'deposit' && amt > 0) moneyIn += amt;
      if (tx.kind === 'withdrawal' && amt < 0) moneyOut += Math.abs(amt);
    }
  }

  // --- List scope (search + list period) ---
  const q = query.trim().toLowerCase();
  const scope = useMemo(() => {
    let out = items;
    if (listPeriod) {
      const back = listPeriod === 1 ? 7 : 30;
      const cutoff = manilaDay(new Date(Date.now() - (back - 1) * DAY_MS));
      out = out.filter((tx) => manilaDay(new Date(tx.created_at)) >= cutoff);
    }
    if (q) {
      out = out.filter((tx) => {
        const hay = `${tx.note || ''} ${tx.kind || ''} ${tx.ref || ''} ${TX_LABEL[tx.kind] || ''} ${Math.abs(Number(tx.amount) || 0)}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return out;
  }, [items, q, listPeriod]);

  const counts = useMemo(() => {
    const map = {};
    for (const c of CATS) map[c.id] = countFor(c, scope);
    return map;
  }, [scope]);

  const filtered = useMemo(() => {
    if (cat === 'all') return scope;
    const c = CAT_BY_ID[cat];
    if (!c || !c.kinds) return scope;
    return scope.filter((tx) => c.kinds.includes(tx.kind));
  }, [scope, cat]);

  const groups = useMemo(() => {
    const out = [];
    const map = new Map();
    for (const tx of filtered) {
      const key = manilaDay(new Date(tx.created_at));
      let g = map.get(key);
      if (!g) {
        g = { day: key, items: [], net: 0 };
        map.set(key, g);
        out.push(g);
      }
      g.items.push(tx);
      g.net += Number(tx.amount) || 0;
    }
    return out;
  }, [filtered]);

  if (loading && !data) return <div className="dash"><EmotradexLoader /></div>;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  function selectCat(id, focus = false) {
    const next = CAT_BY_ID[id] ? id : 'all';
    setCat(next);
    const rail = railRef.current;
    const el = catRefs.current[next];
    if (rail && el) {
      try {
        const target = el.offsetLeft - rail.clientWidth / 2 + el.offsetWidth / 2;
        rail.scrollTo({ left: Math.max(0, target), behavior: reducedMotion() ? 'auto' : 'smooth' });
      } catch {}
    }
    if (focus) catRefs.current[next]?.focus?.();
  }

  function onRailKeyDown(e, i) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    let next = i;
    if (e.key === 'ArrowLeft') next = Math.max(0, i - 1);
    else if (e.key === 'ArrowRight') next = Math.min(CATS.length - 1, i + 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = CATS.length - 1;
    selectCat(CATS[next].id, true);
  }

  function focusSearch() {
    const el = searchRef.current;
    if (!el) return;
    try { el.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }); } catch {}
    el.focus({ preventScroll: true });
  }

  function goBack() {
    if (typeof window !== 'undefined' && window.history.length > 1) router.back();
    else router.push('/app');
  }

  function onBarsKeyDown(e) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Escape') { setSelIdx(null); return; }
    let next = selIdx == null ? nDays - 1 : selIdx;
    if (e.key === 'ArrowLeft') next = Math.max(0, next - 1);
    else if (e.key === 'ArrowRight') next = Math.min(nDays - 1, next + 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = nDays - 1;
    setSelIdx(next);
  }

  const selBucket = selIdx != null ? buckets[selIdx] : null;
  const tipP = selIdx != null ? ((selIdx + 0.5) / nDays).toFixed(5) : 0.5;
  const rangeK = rangeDays === 7 ? 0 : rangeDays === 14 ? 1 : 2;
  const dayLabelFor = (d) => (d === todayKey ? 'Today' : d === yesterdayKey ? 'Yesterday' : dayLabel(d));

  function stackParts(b) {
    if (series === 'all') {
      return [
        { key: 'bots', value: b.bots },
        { key: 'team', value: b.team },
        { key: 'perks', value: b.perks },
      ].filter((p) => p.value > 0);
    }
    const v = b[series];
    return v > 0 ? [{ key: series, value: v }] : [];
  }

  let rowSeq = 0;

  return (
    <div className="dash avx">
      <header className="av-head">
        <button type="button" className="av-hbtn" aria-label="Go back" onClick={goBack}>
          <Msvg html={MSVG.activity[0]} />
        </button>
        <h1>Activity</h1>
        <button type="button" className="av-hbtn" aria-label="Search transactions" onClick={focusSearch}>
          <Msvg html={MSVG.activity[1]} />
        </button>
      </header>

      <div className="av-body">
        <Msvg html={MSVG.activity[2]} />

        <div className="av-rail" role="tablist" aria-label="Transaction type" ref={railRef} style={{ '--sel': activeCat.color }}>
          <span
            className="av-rail-ind"
            aria-hidden="true"
            ref={indRef}
            style={{ '--x': `${ind.x}px`, '--w': `${ind.w}px` }}
          />
          {CATS.map((c, i) => {
            const count = counts[c.id] || 0;
            const on = cat === c.id;
            const label = count > 0 ? `${c.label}, ${count}` : c.label;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                className={`av-cat${on ? ' on' : ''}`}
                aria-label={label}
                style={{ '--i': i, '--cc': c.color }}
                ref={(el) => { catRefs.current[c.id] = el; }}
                onClick={() => selectCat(c.id)}
                onKeyDown={(e) => onRailKeyDown(e, i)}
              >
                <span className="av-cat-art">
                  <Msvg html={MSVG.activity[c.icon]} />
                  {count > 0 ? <em className="av-cat-n" aria-hidden="true">{count}</em> : null}
                </span>
                <span className="av-cat-t">{c.label}</span>
              </button>
            );
          })}
        </div>

        <div className="av-grid">
          <div className="av-col-l">
            <section className="av-sum av-in" aria-label={`Last ${rangeDays} days`} style={{ '--d': '60ms' }}>
              <span className="av-orb a" aria-hidden="true" />
              <span className="av-orb b" aria-hidden="true" />

              <div className="av-sum-top">
                <div className="av-sum-l">
                  <span className="av-eye">Last {rangeDays} days</span>
                  <b className="av-total mono" aria-live="polite">{fmtPlus(rangeTotal)}</b>
                  <span className="av-sub">earned in total</span>
                </div>
                <span className="av-sum-bot" aria-hidden="true">
                  <Robot kind="zippy" size={70} hover glow="#7CEBFF" />
                </span>
              </div>

              <div className="av-chips" role="radiogroup" aria-label="Chart series">
                {SERIES_OPTIONS.map((s) => {
                  const on = series === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={`av-chip s-${s.id}${on ? ' on' : ''}`}
                      onClick={() => setSeries(s.id)}
                    >
                      <i aria-hidden="true" />{s.label}
                    </button>
                  );
                })}
              </div>

              <div className="av-chart">
                <div
                  className={`av-tip${selBucket ? ' show' : ''}`}
                  aria-live="polite"
                  style={{ '--p': tipP }}
                >
                  {selBucket ? (
                    <>
                      <small>{selBucket.day === todayKey ? 'Today' : dayLabel(selBucket.day)}</small>
                      <b>{fmtChart(selBucket.total)}</b>
                      {series === 'all' && selBucket.total > 0 ? (
                        <div className="av-tip-br">
                          {stackParts(selBucket).map((p) => (
                            <span key={p.key} className={`s-${p.key}`}>
                              <i aria-hidden="true" />{peso(p.value, { decimals: 0 })}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </div>

                <div
                  className={`av-bars${selIdx !== null && selIdx >= 0 ? ' has-sel' : ''}`}
                  role="group"
                  aria-label={`Daily output, ${peso(rangeTotal)} over ${rangeDays} days. Use arrow keys to inspect days.`}
                  tabIndex={0}
                  style={{ '--n': nDays }}
                  onKeyDown={onBarsKeyDown}
                >
                  <span className="av-avg" aria-hidden="true" style={{ '--h': avgH }}>
                    <em className="mono">avg {peso(Math.round(rangeAvg), { decimals: 0 })}</em>
                  </span>
                  {buckets.map((b, i) => {
                    const zero = b.total <= 0;
                    const h = Math.max(0.035, rangeMax > 0 ? b.total / rangeMax : 0);
                    const parts = stackParts(b);
                    const isToday = i === nDays - 1;
                    let xLabel = '';
                    if (i === 0) xLabel = dayLabel(b.day);
                    else if (i === midIdx) xLabel = dayLabel(b.day);
                    else if (isToday) xLabel = 'Today';
                    const cls = `av-col${zero ? ' zero' : ''}${isToday ? ' today' : ''}${selIdx === i ? ' sel' : ''}`;
                    return (
                      <button
                        key={b.day}
                        type="button"
                        tabIndex={-1}
                        className={cls}
                        aria-label={`${dayLabel(b.day)}: ${fmtChart(b.total)}`}
                        aria-pressed={selIdx === i}
                        onClick={() => setSelIdx((prev) => (prev === i ? null : i))}
                      >
                        <span className="av-stack" style={{ '--h': h, '--i': i }}>
                          {parts.map((p) => (
                            <i key={p.key} className={`s-${p.key}`} style={{ flexGrow: p.value }} />
                          ))}
                        </span>
                        <span className="av-x">{xLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="av-seg av-range" role="radiogroup" aria-label="Range" style={{ '--n': 3, '--k': rangeK }}>
                <span className="av-seg-th" aria-hidden="true" />
                {RANGE_OPTIONS.map((d, i) => {
                  const on = rangeDays === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={on ? 'on' : ''}
                      onClick={() => { setRangeDays(d); setSelIdx(null); }}
                    >
                      {d}d
                    </button>
                  );
                })}
              </div>

              <div className="av-tiles">
                <div className="av-tile in">
                  <span className="av-tile-ic" aria-hidden="true"><Msvg html={MSVG.activity[16]} /></span>
                  <small>Money in</small>
                  <b className="mono">{peso(moneyIn, { decimals: 0 })}</b>
                  <span>Top-ups</span>
                </div>
                <div className="av-tile out">
                  <span className="av-tile-ic" aria-hidden="true"><Msvg html={MSVG.activity[17]} /></span>
                  <small>Money out</small>
                  <b className="mono">{peso(moneyOut, { decimals: 0 })}</b>
                  <span>Withdrawals</span>
                </div>
              </div>
            </section>
          </div>

          <div className="av-col-r">
            <section className="av-list av-in" aria-label="Transactions" style={{ '--d': '120ms' }}>
              <div className="av-tools">
                <label className="av-search">
                  <Msvg html={MSVG.activity[18]} />
                  <input
                    ref={searchRef}
                    placeholder="Search amount, GCash, reference…"
                    aria-label="Search transactions"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <div className="av-seg av-period" role="radiogroup" aria-label="Period" style={{ '--n': 3, '--k': listPeriod }}>
                  <span className="av-seg-th" aria-hidden="true" />
                  {[
                    { label: 'All', val: 0 },
                    { label: '7d', val: 1 },
                    { label: '30d', val: 2 },
                  ].map((opt) => {
                    const on = listPeriod === opt.val;
                    return (
                      <button
                        key={opt.val}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        className={on ? 'on' : ''}
                        onClick={() => setListPeriod(opt.val)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {groups.length ? (
                <div className="av-days">
                  {groups.map((g) => {
                    const label = dayLabelFor(g.day);
                    const netUp = g.net >= 0;
                    return (
                      <div className="av-day" key={g.day}>
                        <div className="av-dh">
                          <b>{label}</b>
                          <span>
                            <em className={`mono ${netUp ? 'up' : 'down'}`}>{g.net === 0 ? peso(0) : fmtPlus(g.net)}</em>
                            <small>{g.items.length} {g.items.length === 1 ? 'item' : 'items'}</small>
                          </span>
                        </div>
                        <ul>
                          {g.items.map((tx) => {
                            const amt = Number(tx.amount) || 0;
                            const up = amt >= 0;
                            const tone = TX_TONE[tx.kind] || 'slate';
                            const idx = rowSeq;
                            rowSeq += 1;
                            return (
                              <li key={tx.id ?? `${tx.created_at}-${idx}`} className="av-row" style={{ '--i': idx }}>
                                <span className={`av-ic t-${tone}`} aria-hidden="true">
                                  <Msvg html={rowIcon(tx)} />
                                </span>
                                <div className="av-rb">
                                  <b>{tx.note || TX_LABEL[tx.kind] || tx.kind}</b>
                                  <small>{manilaTime(tx.created_at)}</small>
                                </div>
                                <div className="av-ra">
                                  <b className={`mono ${up ? 'up' : 'down'}`}>
                                    {amt === 0 ? peso(0) : `${up ? '+' : '−'}${peso(Math.abs(amt))}`}
                                  </b>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="av-empty">
                  <div className="av-empty-art" aria-hidden="true">
                    <span className="av-empty-halo" />
                    <span className="av-empty-bot">
                      <Robot kind="sprout" size={110} sleep glow="#7CFFE3" />
                    </span>
                  </div>
                  <b>{q || cat !== 'all' || listPeriod ? 'No matching activity' : 'Nothing here yet'}</b>
                  <p>
                    {q
                      ? 'Try a different keyword or clear the search to see all entries.'
                      : cat !== 'all' || listPeriod
                        ? 'Nothing in this filter yet. Try another category or period.'
                        : 'Once money moves in or out of your wallet, it will be listed here.'}
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
