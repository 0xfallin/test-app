'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import { peso } from '../../lib/format.js';
import { ROBOT_META } from '../../lib/catalog.js';
import { api, toast, publishBalance, celebrate } from '../ui.js';
import Robot from '../Robot.js';

const QUICK_DAYS = [7, 30, 100, 200];
const BURST = Array.from({ length: 12 }, (_, i) => ({
  a: i * 30 + 12,
  d: 68 + (i % 5) * 16,
  s: 0.65 + (i % 4) * 0.16,
}));

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.5 6 8.5 12l6 6" />
    </svg>
  );
}

function LevelBolt() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="M7 .8 2.6 6.9h3l-.7 4.3 4.5-6.2h-3L7 .8Z" fill="currentColor" />
    </svg>
  );
}

function CtaArrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path className="ar" d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" />
      <path className="bolt" d="M11.2 2.5 5.5 11h4l-.8 6.5 5.8-8.6h-4l.7-6.4Z" />
    </svg>
  );
}

function PowerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5v7.5" />
      <path d="M6.6 7.4a7 7 0 1 0 10.8 0" />
    </svg>
  );
}

function CycleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.7 4.5v3.8h-3.8" />
      <path d="M12 8.2V12l2.6 1.6" />
    </svg>
  );
}

function CoinsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="6.2" rx="6.6" ry="2.5" />
      <path d="M5.4 6.2v5.6c0 1.4 3 2.5 6.6 2.5s6.6-1.1 6.6-2.5V6.2" />
      <path d="M5.4 11.8v5.6c0 1.4 3 2.5 6.6 2.5s6.6-1.1 6.6-2.5v-5.6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.6 8.4 6.6 11.2 12.4 4.8" />
    </svg>
  );
}

export default function BotDetailMobile({ plan, plans = [], balance = 0, minDeposit = 100 }) {
  const router = useRouter();
  const meta = ROBOT_META[plan.kind] || ROBOT_META.nova;
  const reduce = useReducedMotion();
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const tlRef = useRef(null);
  const tiltRef = useRef(null);
  const statsRef = useRef(null);
  const payingRef = useRef(false);
  const [statsIn, setStatsIn] = useState(false);
  const [day, setDay] = useState(7);
  const [drag, setDrag] = useState(false);
  const [charging, setCharging] = useState(false);
  const [go, setGo] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [walletBalance, setWalletBalance] = useState(() => Number(balance) || 0);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const timers = useRef([]);

  const days = Number(plan.days) || 200;
  const from = Number(plan.min_amount) || 0;
  const daily = Number(plan.daily_min) || 0;
  const total = from * (Number(plan.total_pct) || 0) / 100;
  const totalPct = Number(plan.total_pct) || 0;
  const a = plan.color_a || meta.a;
  const b = plan.color_b || meta.b;
  const bal = walletBalance;
  const shortfall = Math.max(0, from - bal);
  const topupAmt = Math.max(Math.ceil(shortfall), Number(minDeposit) || 0);

  // Keep the local wallet balance in sync with fetched account data.
  useEffect(() => {
    setWalletBalance(Number(balance) || 0);
  }, [balance]);

  const ordered = useMemo(() => [...plans].sort((x, y) => Number(x.level) - Number(y.level)), [plans]);
  const idx = ordered.findIndex((p) => p.kind === plan.kind);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;

  // Clean up timers.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  // Reveal on-scroll sections + stats.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const targets = Array.from(root.querySelectorAll('[data-rv]'));
    if (reduce || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-in'));
      setStatsIn(true);
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.14 });
    targets.forEach((el) => io.observe(el));

    let sio;
    const stats = statsRef.current;
    if (stats) {
      sio = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          setStatsIn(true);
          sio.unobserve(en.target);
        });
      }, { threshold: 0.2 });
      sio.observe(stats);
    } else {
      setStatsIn(true);
    }
    return () => {
      io.disconnect();
      if (sio) sio.disconnect();
    };
  }, [reduce]);

  // Timeline progress + step highlight.
  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return undefined;
    const steps = Array.from(tl.querySelectorAll('.bd-step'));
    const nodes = steps.map((s) => s.querySelector('.bd-node'));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const hero = heroRef.current;
      if (hero) hero.style.setProperty('--sy', reduce ? '0' : String(Math.min(460, Math.max(0, window.scrollY))));
      const limit = vh * 0.7;
      const r = tl.getBoundingClientRect();
      const first = nodes[0] ? nodes[0].getBoundingClientRect() : null;
      const last = nodes[nodes.length - 1] ? nodes[nodes.length - 1].getBoundingClientRect() : null;
      const t = first ? first.top + first.height / 2 - r.top : 30;
      const h = first && last
        ? Math.max(1, last.top + last.height / 2 - (first.top + first.height / 2))
        : Math.max(1, r.height - 140);
      tl.style.setProperty('--tl-t', `${t.toFixed(1)}px`);
      tl.style.setProperty('--tl-h', `${h.toFixed(1)}px`);
      const m = reduce ? 1 : Math.min(1, Math.max(0, (limit - (r.top + t)) / h));
      tl.style.setProperty('--tp', m.toFixed(4));
      steps.forEach((step, i) => {
        const n = nodes[i] || step;
        const nb = n.getBoundingClientRect();
        step.classList.toggle('on', !!reduce || nb.top + nb.height / 2 <= limit);
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduce]);

  function activate() {
    if (charging || go) return;
    setCharging(true);
    try { navigator.vibrate?.(14); } catch {}
    timers.current.push(setTimeout(() => {
      setCharging(false);
      setGo(true);
    }, 640));
    timers.current.push(setTimeout(() => {
      setGo(false);
      setPayError('');
      setSheetOpen(true);
    }, 820));
  }

  function closeSheet() {
    if (payingRef.current) return;
    setPayError('');
    setSheetOpen(false);
  }

  async function activateFromWallet() {
    if (payingRef.current) return;
    if (walletBalance < from) return;
    payingRef.current = true;
    setPaying(true);
    setPayError('');
    try {
      const res = await api('/api/positions/buy', {
        method: 'POST',
        body: { planId: plan.id, amount: from },
      });
      if (res?.balance != null) {
        setWalletBalance(Number(res.balance));
        publishBalance(res.balance);
      }
      celebrate({ coins: true, count: 100 });
      toast(`${plan.name} robot activated from your wallet!`);
      payingRef.current = false;
      setPaying(false);
      setSheetOpen(false);
      router.push(`/app/positions/${res.position.id}`);
    } catch (err) {
      if (err?.code === 'insufficient') {
        try {
          const fresh = await api('/api/bots');
          if (fresh?.balance != null) {
            setWalletBalance(Number(fresh.balance));
            publishBalance(fresh.balance);
          }
        } catch {}
      }
      setPayError(err?.message || 'Could not activate this bot. Please try again.');
      payingRef.current = false;
      setPaying(false);
    }
  }

  function onHeroMove(e) {
    if (e.pointerType !== 'mouse' || !tiltRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltRef.current.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    tiltRef.current.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  }
  function onHeroLeave() {
    if (!tiltRef.current) return;
    tiltRef.current.style.setProperty('--px', '0');
    tiltRef.current.style.setProperty('--py', '0');
  }

  const safeDay = Math.min(days, Math.max(1, Number(day) || 1));
  const collected = daily * safeDay;
  const pctPrice = from > 0 ? Math.round(collected / from * 100) : 0;
  const frac = days > 1 ? (safeDay - 1) / (days - 1) : 0;
  const quickDays = QUICK_DAYS.filter((d) => d <= days);

  const steps = [
    {
      n: '01',
      t: 'Activate once',
      d: `One payment of ${peso(from)} puts this bot to work.`,
      chipSmall: 'One-time',
      chipValue: peso(from),
      icon: <PowerIcon />,
    },
    {
      n: '02',
      t: 'It works every day',
      d: `Credits ${peso(daily)} to your wallet every 24 hours for ${days} days.`,
      chipSmall: 'Every 24h',
      chipValue: `+${peso(daily)}`,
      icon: <CycleIcon />,
    },
    {
      n: '03',
      t: 'Your total output',
      d: `Everything it pays over the full cycle, and the whole payout: the activation price is not returned. That's ${totalPct.toLocaleString('en-PH')}% of what you paid.`,
      chipSmall: 'Total',
      chipValue: peso(total),
      icon: <CoinsIcon />,
    },
  ];

  const rootClass = [
    'bd-page',
    'is-mounted',
    charging ? 'is-charging' : '',
    go ? 'is-go' : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      <div ref={rootRef} className={rootClass} style={{ '--bd-a': a, '--bd-b': b }}>
        <div className="bd-grid">
          <aside className="bd-left">
            <section
              ref={heroRef}
              className="bd-hero"
              aria-label={`${plan.name}, level ${plan.level}`}
              onPointerMove={onHeroMove}
              onPointerLeave={onHeroLeave}
            >
              <div className="bd-h-bg" aria-hidden="true">
                <span className="bd-h-grid" />
                <span className="bd-h-glow" />
                <span className="bd-h-ring" />
                <span className="bd-h-rings"><i /><i /></span>
              </div>
              <Link href="/app/bots" className="bd-back" aria-label="Back to the bot showroom">
                <BackIcon />
              </Link>
              <span className="bd-lv"><LevelBolt />L{plan.level} · {plan.tier}</span>
              <div className="bd-h-stage">
                <span className="bd-h-pad" aria-hidden="true" />
                <span className="bd-h-wave" aria-hidden="true" />
                <span className="bd-h-tick" aria-hidden="true">+{peso(daily)}</span>
                <div className="bd-h-bot">
                  <div className="bd-h-tilt" ref={tiltRef}>
                    <Robot
                      kind={plan.kind}
                      size={220}
                      talk
                      glow={meta.glow}
                      className="bd-robot"
                      style={{ width: 220, height: 238.33 }}
                    />
                  </div>
                </div>
                {(charging || go) ? (
                  <span className="bd-burst" aria-hidden="true">
                    {BURST.map((p, i) => (
                      <i key={i} style={{ '--ang': `${p.a}deg`, '--dist': `${p.d}px`, '--sc': p.s, '--dl': `${(i % 5) * 40}ms` }} />
                    ))}
                  </span>
                ) : null}
              </div>
            </section>

            <header className="bd-id">
              <h1>{plan.name} <span>· L{plan.level}</span></h1>
              <p className="bd-sub"><b>{peso(from)}</b><i aria-hidden="true">·</i>{days} days</p>
              <em>{plan.tagline}</em>
            </header>

            <div ref={statsRef} className={`bd-stats${statsIn ? ' is-in' : ''}`}>
              <div>
                <small>Daily output</small>
                <b>{peso(daily)}</b>
              </div>
              <div>
                <small>Works</small>
                <b>{days} days</b>
              </div>
              <div>
                <small>Total output</small>
                <b>{peso(total)}</b>
              </div>
            </div>

            <div className="bd-buy" role="region" aria-label="Activate">
              <div className="bd-bal">
                <small>Available balance</small>
                <b>{peso(bal)}</b>
              </div>
              <button
                type="button"
                className="bd-cta"
                onClick={activate}
                disabled={charging || go}
                aria-busy={charging || go || undefined}
                aria-label={`Activate ${plan.name}, ${peso(from)}`}
              >
                <span className="bd-cta-fill" aria-hidden="true" />
                <span className="bd-cta-sheen" aria-hidden="true" />
                <span className="bd-cta-lbl" aria-hidden="true">
                  <span className="l-idle">Activate this bot</span>
                  <span className="l-charge">Powering up<span className="bd-dots"><i /><i /><i /></span></span>
                  <span className="l-go">{plan.name} is ready!</span>
                </span>
                <span className="bd-cta-ar" aria-hidden="true"><CtaArrow /></span>
              </button>
            </div>
          </aside>

          <div className="bd-right">
            <section className="bd-how" aria-labelledby="bd-how-h">
              <h2 id="bd-how-h" className="bd-eye" data-rv="true">How it works</h2>
              <ol className="bd-tl" ref={tlRef}>
                <span className="bd-tl-line" aria-hidden="true"><i /></span>
                {steps.map((s, i) => (
                  <li key={s.n} className="bd-step" data-rv="true" style={{ '--j': i }}>
                    <span className="bd-node" aria-hidden="true">{s.icon}<i /></span>
                    <div className="bd-step-b">
                      <span className="bd-step-n" aria-hidden="true">{s.n}</span>
                      <h3>{s.t}</h3>
                      <p>{s.d}</p>
                      <span className="bd-chip">
                        <small>{s.chipSmall}</small>
                        <b>{s.chipValue}</b>
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section
              className={`bd-card bd-sim${drag ? ' is-drag' : ''}`}
              data-rv="true"
              aria-labelledby="bd-sim-h"
            >
              <div className="bd-sim-top">
                <div>
                  <h2 id="bd-sim-h">Output simulator</h2>
                  <p>Drag to see how much this bot sends you by each day.</p>
                </div>
                <span className="bd-sim-bot" aria-hidden="true">
                  <Robot kind={plan.kind} size={64} glow={meta.glow} style={{ width: 64, height: 69.33 }} />
                </span>
              </div>
              <div className="bd-sim-out" aria-live="polite">
                <small>Collected by day {safeDay}</small>
                <b className="bd-sim-val">
                  <span className="bd-sr">{peso(collected)}</span>
                  <span aria-hidden="true">{peso(collected)}</span>
                </b>
                <span className="bd-sim-meta">
                  <i>{pctPrice.toLocaleString('en-PH')}% of the price</i>
                  <span>{safeDay} of {days} days</span>
                </span>
              </div>
              <div className="bd-range" style={{ '--p': frac.toFixed(4) }}>
                <div className="bd-range-ends" aria-hidden="true">
                  <span>Day 1</span>
                  <span>Day {days}</span>
                </div>
                <div className="bd-range-box">
                  <span className="bd-range-track" aria-hidden="true"><i /></span>
                  <input
                    type="range"
                    min="1"
                    max={days}
                    step="1"
                    value={safeDay}
                    aria-label="Day"
                    aria-valuetext={`Day ${safeDay}, ${peso(collected)} collected`}
                    onChange={(e) => setDay(Number(e.target.value))}
                    onPointerDown={() => setDrag(true)}
                    onPointerUp={() => setDrag(false)}
                    onPointerCancel={() => setDrag(false)}
                    onBlur={() => setDrag(false)}
                  />
                </div>
                <div className="bd-ticks" aria-hidden="true">
                  {quickDays.map((q) => (
                    <span
                      key={q}
                      className={`bd-tick${safeDay >= q ? ' on' : ''}`}
                      style={{ '--t': ((q - 1) / Math.max(1, days - 1)).toFixed(4) }}
                    >
                      <i />{q}
                    </span>
                  ))}
                </div>
              </div>
              <p className="bd-cap">The bot always works {days} days. This only shows what you will have collected by the day you pick.</p>
              <div className="bd-quick" role="group" aria-label="Jump to a day">
                {quickDays.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className={safeDay === q ? 'on' : ''}
                    aria-pressed={safeDay === q}
                    onClick={() => setDay(q)}
                  >
                    By day {q}
                  </button>
                ))}
              </div>
              <p className="bd-fine">Estimate based on the daily output. Actual payouts appear in your activity.</p>
            </section>

            <section className="bd-card bd-inc" data-rv="true" aria-labelledby="bd-inc-h">
              <h2 id="bd-inc-h">What&apos;s included</h2>
              <ul>
                <li style={{ '--j': 0 }}>
                  <span className="bd-ck"><CheckIcon /></span>
                  <div>
                    <b>Daily output</b>
                    <small>{peso(daily)} credited every 24 hours</small>
                  </div>
                </li>
                <li style={{ '--j': 1 }}>
                  <span className="bd-ck"><CheckIcon /></span>
                  <div>
                    <b>Level {plan.level}</b>
                    <small>{plan.tier} tier bot</small>
                  </div>
                </li>
                <li style={{ '--j': 2 }}>
                  <span className="bd-ck"><CheckIcon /></span>
                  <div>
                    <b>Works for you</b>
                    <small>{days} days, paid to your wallet automatically</small>
                  </div>
                </li>
              </ul>
            </section>

            <section className="bd-card bd-about" data-rv="true" aria-labelledby="bd-about-h">
              <h2 id="bd-about-h">About this bot</h2>
              <p className="bd-about-tag">{plan.tagline}</p>
              <p className="bd-about-sty">{plan.blurb}</p>
              <h3>What you get</h3>
              <ul>
                <li>Daily output added to your wallet automatically</li>
                <li>Clear progress of its working days</li>
                <li>Works independently of your other bots</li>
              </ul>
            </section>

            {(prev || next) ? (
              <nav className="bd-more" data-rv="true" aria-label="More bots">
                {prev ? (
                  <Link
                    href={`/app/bots/${prev.kind}`}
                    className="bd-more-a"
                    style={{ '--bd-a': prev.color_a || (ROBOT_META[prev.kind] || meta).a, '--bd-b': prev.color_b || (ROBOT_META[prev.kind] || meta).b }}
                  >
                    <span className="bd-more-bot" aria-hidden="true">
                      <Robot kind={prev.kind} size={40} glow={(ROBOT_META[prev.kind] || meta).glow} style={{ width: 40, height: 43.33 }} />
                    </span>
                    <span>
                      <small>Previous</small>
                      <b>{prev.name} · L{prev.level}</b>
                    </span>
                  </Link>
                ) : null}
                {next ? (
                  <Link
                    href={`/app/bots/${next.kind}`}
                    className="bd-more-a nx"
                    style={{ '--bd-a': next.color_a || (ROBOT_META[next.kind] || meta).a, '--bd-b': next.color_b || (ROBOT_META[next.kind] || meta).b }}
                  >
                    <span>
                      <small>Next</small>
                      <b>{next.name} · L{next.level}</b>
                    </span>
                    <span className="bd-more-bot" aria-hidden="true">
                      <Robot kind={next.kind} size={40} glow={(ROBOT_META[next.kind] || meta).glow} style={{ width: 40, height: 43.33 }} />
                    </span>
                  </Link>
                ) : null}
              </nav>
            ) : null}

            <p className="bd-foot">The price and the daily output of this bot are fixed. The exact schedule is shown again before you pay.</p>
          </div>
        </div>
      </div>

      {sheetOpen ? (
        <div
          onClick={() => { if (!paying) closeSheet(); }}
          style={{ position: 'fixed', inset: 0, zIndex: 90, display: 'grid', placeItems: 'end center', background: 'rgba(10,14,40,.5)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
        >
          <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="bd-stitle" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grab" aria-hidden="true" />
            <div className="sheet-h">
              <button type="button" className="btn sm" onClick={closeSheet} disabled={paying}>← Back</button>
              <button type="button" className="btn sm" aria-label="Close" onClick={closeSheet} disabled={paying}>✕</button>
            </div>
            <h3 id="bd-stitle" className="sheet-title">Activate {plan.name}</h3>
            <div className="cs-hero" style={{ '--cs-a': a, '--cs-b': b }}>
              <span className="cs-bot">
                <Robot kind={plan.kind} size={78} talk glow={meta.glow} style={{ width: 78, height: 84.5 }} />
              </span>
              <div className="cs-info">
                <div className="cs-top">
                  <span className="cs-name">{plan.name} · Level {plan.level}</span>
                  <button type="button" className="cs-change" aria-expanded="false" onClick={closeSheet} disabled={paying}>Change bot</button>
                </div>
                <b className="cs-price ms-num">{peso(from, { decimals: 0 })}</b>
                <span className="cs-daily ms-num">{peso(daily)} every day · {days} days</span>
                <span className="cs-total">Total output <b className="ms-num">{peso(total)}</b></span>
              </div>
            </div>
            <p className="cs-short ms-num">
              Usable for a robot: {peso(bal)}.
              {shortfall > 0
                ? ` ${peso(shortfall)} short. Top up at least ${peso(topupAmt, { decimals: 0 })}, then activate ${plan.name} from your wallet.`
                : ` You have enough wallet balance to activate ${plan.name}.`}
            </p>
            <div className="ms-cta">
              {payError ? <p className="err" id="bdpay-err" role="alert">{payError}</p> : null}
              {shortfall > 0 ? (
                <Link
                  href={`/app/topup?plan=${plan.id}&amount=${topupAmt}`}
                  className="btn primary full lg-btn"
                  onClick={closeSheet}
                >
                  Top up {peso(topupAmt, { decimals: 0 })} to activate {plan.name}
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn primary full lg-btn"
                  onClick={(e) => {
                    if (paying) { e.preventDefault(); return; }
                    activateFromWallet();
                  }}
                  aria-disabled={paying || undefined}
                  aria-busy={paying || undefined}
                  aria-describedby={payError ? 'bdpay-err' : undefined}
                >
                  {paying ? `Activating ${plan.name}…` : `Activate ${plan.name} · ${peso(from, { decimals: 0 })}`}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
