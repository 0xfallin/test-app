'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { api, publishBalance, reducedMotion } from '../ui.js';
import { peso } from '../../lib/format.js';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const CONFETTI = ['#3BB6FF', '#8B5CF6', '#FFC23A', '#FF7AB6', '#3DDC97', '#FFFFFF'];
const CACHE_KEY = 'bota-ci-status';

const dayOf = (day) => Number(String(day || '').slice(8, 10));
const isReduced = () => reducedMotion();

function manilaToday() {
  return new Date(Date.now() + 28800000).toISOString().slice(0, 10);
}

function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function weekOf(day) {
  const d = new Date(`${day}T00:00:00Z`);
  const monday = addDays(day, -((d.getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

function fromLocalStatus(d) {
  const rewards = (d?.rewards || []).map((n) => Number(n) || 0);
  const history = (d?.recent || [])
    .map((r) => ({ day: r.day, amount: Number(r.amount) || 0 }))
    .sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
  const byDay = new Map(history.map((h) => [h.day, h.amount]));
  const today = d?.today || manilaToday();
  const week = weekOf(today).map((day) => ({ day, amount: byDay.has(day) ? byDay.get(day) : null }));
  return {
    today,
    done_today: !!d?.claimed,
    claimed_amount: Number(d?.claimed_amount) || 0,
    total_days: history.length,
    streak: Number(d?.streak) || 0,
    next_index: Number(d?.next_index) || 0,
    next_reward: Number(d?.next_reward) || 0,
    min: rewards.length ? Math.min(...rewards) : 0,
    max: rewards.length ? Math.max(...rewards) : 0,
    week,
    history,
    rewards,
    balance: Number(d?.balance) || 0,
  };
}

function fmtCountdown(ms) {
  if (ms <= 0) return '00:00:00';
  const total = Math.floor(ms / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

function useAnimatedNumber(value, duration = 900) {
  const [display, setDisplay] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    if (isReduced() || current.current === value) {
      setDisplay(value);
      current.current = value;
      return undefined;
    }
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const next = from + (value - from) * (1 - Math.pow(1 - p, 3));
      setDisplay(next);
      current.current = next;
      if (p < 1) raf = requestAnimationFrame(tick);
      else current.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return display;
}

function Flame({ streak }) {
  const capped = Math.min(streak, 30);
  return (
    <span className={`ci-flame${streak > 0 ? ' lit' : ''}`} style={{ '--fs': (0.85 + (capped / 30) * 0.75).toFixed(2) }} aria-hidden="true">
      <svg viewBox="0 0 24 28" width="18" height="21">
        <path className="o" d="M12 1.5c1.2 4.2 6.8 7.2 6.8 14a6.8 6.8 0 0 1-13.6 0c0-3.3 1.7-5.5 3.3-7.2.3 2 1.2 3.3 2.4 3.9C10.4 8.5 10.6 5 12 1.5z" />
        <path className="i" d="M12 13.5c.7 2 3.2 3.2 3.2 6.2a3.2 3.2 0 0 1-6.4 0c0-1.6.9-2.6 1.6-3.4.2.9.6 1.4 1.1 1.6-.1-1.6.1-3 .5-4.4z" />
      </svg>
    </span>
  );
}

function Chest({ state, onClick, disabled }) {
  return (
    <button
      type="button"
      className={`ci-chest ${state}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={state !== 'closed' || disabled ? "Today's gift" : "Open today's gift"}
    >
      <span className="ci-chest-glow" aria-hidden="true" />
      <svg viewBox="0 0 80 72" aria-hidden="true">
        <defs>
          <linearGradient id="ciBox" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9A7BFF" />
            <stop offset="1" stopColor="#5B3FD6" />
          </linearGradient>
          <linearGradient id="ciLid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B49BFF" />
            <stop offset="1" stopColor="#7357F0" />
          </linearGradient>
          <linearGradient id="ciGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFE58A" />
            <stop offset=".55" stopColor="#FFC23A" />
            <stop offset="1" stopColor="#E89A00" />
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="69" rx="28" ry="3.2" className="ci-chest-sh" />
        <g className="ci-chest-in">
          <ellipse cx="40" cy="34" rx="22" ry="6" fill="#FFE58A" opacity=".9" />
          <circle cx="33" cy="33" r="4" fill="url(#ciGold)" />
          <circle cx="42" cy="31.5" r="4.4" fill="url(#ciGold)" />
          <circle cx="49" cy="34" r="3.6" fill="url(#ciGold)" />
        </g>
        <rect x="10" y="33" width="60" height="34" rx="7" fill="url(#ciBox)" />
        <rect x="10" y="33" width="60" height="6" rx="3" fill="#000" opacity=".12" />
        <rect x="35" y="33" width="10" height="34" fill="url(#ciGold)" />
        <g className="ci-lid">
          <path d="M8 34V27a16 13 0 0 1 16-13h32a16 13 0 0 1 16 13v7z" fill="url(#ciLid)" />
          <rect x="35" y="14" width="10" height="20" fill="url(#ciGold)" />
          <path d="M16 20h12" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
          <rect x="33" y="28" width="14" height="13" rx="3.5" fill="url(#ciGold)" stroke="#B87400" strokeWidth="1.2" />
          <circle cx="40" cy="33.5" r="2.1" fill="#7C4A03" />
          <rect x="39.1" y="34" width="1.8" height="4" rx=".9" fill="#7C4A03" />
        </g>
      </svg>
    </button>
  );
}

function CheckinSkeleton() {
  return (
    <div className="ci-grid" aria-busy="true" aria-label="Loading check-in">
      <div className="ci-col">
        <div className="ci-sk ci-sk-hero" />
        <div className="ci-sk ci-sk-line" />
        <div className="ci-card">
          <div className="ci-sk ci-sk-t" />
          <div className="ci-week">
            {DAYS.map((d) => <div key={d} className="ci-sk ci-sk-tile" />)}
          </div>
        </div>
        <div className="ci-sk ci-sk-btn" />
      </div>
      <div className="ci-col">
        <div className="ci-sk ci-sk-hist" />
      </div>
    </div>
  );
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export default function CheckinMobile() {
  const router = useRouter();
  const [status, setStatus] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [phase, setPhase] = useState('idle');
  const [claimError, setClaimError] = useState(null);
  const [revealAmount, setRevealAmount] = useState(0);
  const [stampDay, setStampDay] = useState(null);
  const [revealKey, setRevealKey] = useState(0);
  const [flies, setFlies] = useState([]);
  const [countdown, setCountdown] = useState(0);
  const [histOpen, setHistOpen] = useState(false);
  const timers = useRef([]);
  const chestRef = useRef(null);
  const reloading = useRef(false);

  const after = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  const load = useCallback(async () => {
    setLoadError(false);
    reloading.current = false;
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (cached && cached.today === manilaToday()) {
        setStatus((s) => s ?? cached);
      }
    } catch {}
    try {
      const data = await api('/api/checkin');
      const next = fromLocalStatus(data);
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch {}
      setStatus(next);
      setPhase(next.done_today ? 'done' : 'idle');
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    load();
    return () => timers.current.forEach(clearTimeout);
  }, [load]);

  const doneToday = !!status?.done_today;

  useEffect(() => {
    if (!doneToday) return undefined;
    const tick = () => {
      const left = 86400000 - ((Date.now() + 28800000) % 86400000);
      setCountdown(left);
      if (left < 1000 && !reloading.current) {
        reloading.current = true;
        setTimeout(load, 1500);
      }
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [doneToday, load]);

  const total = useAnimatedNumber(status?.total_days ?? 0);
  const streakShown = useAnimatedNumber(status?.streak ?? 0);
  const revealShown = useAnimatedNumber(revealAmount, 1100);

  const flyCoins = useCallback(() => {
    const rect = chestRef.current?.getBoundingClientRect();
    const wallet = [...document.querySelectorAll('.an-wallet')].find((el) => el.getClientRects().length > 0);
    const wr = wallet?.getBoundingClientRect();
    if (!rect || isReduced()) {
      window.dispatchEvent(new Event('alon-refresh'));
      return;
    }
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + 0.35 * rect.height;
    const land = !!wr && wr.width > 0 && wr.height > 0;
    const tx = land ? wr.left + 18 : cx;
    const ty = land ? wr.top + wr.height / 2 : cy - 160;
    const now = Date.now();
    setFlies(Array.from({ length: 7 }, (_, i) => ({
      id: now + i,
      x: cx + (i - 3) * 6,
      y: cy,
      dx: tx - cx - (i - 3) * 6,
      dy: ty - cy,
      delay: 70 * i,
      land,
    })));
    after(() => {
      window.dispatchEvent(new Event('alon-refresh'));
      if (wallet && land) {
        wallet.classList.remove('ci-bump');
        void wallet.offsetWidth;
        wallet.classList.add('ci-bump');
        after(() => wallet.classList.remove('ci-bump'), 700);
      }
    }, 1110);
    after(() => setFlies([]), 1490);
  }, [after]);

  const claim = useCallback(async () => {
    if (!status || status.done_today || phase !== 'idle') return;
    setClaimError(null);
    setPhase('opening');
    const started = performance.now();
    try {
      const res = await api('/api/checkin', { method: 'POST' });
      const next = fromLocalStatus({ ...(res.status || {}), balance: res.balance ?? res.status?.balance });
      if (res.balance != null) publishBalance(res.balance);
      const apply = () => {
        const amount = Number(res.amount || 0);
        setRevealAmount(amount);
        setStatus(next);
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch {}
        setStampDay(next.today);
        setRevealKey((k) => k + 1);
        setPhase('reveal');
        after(flyCoins, 1250 * (isReduced() ? 0 : 1));
        after(() => setPhase('done'), isReduced() ? 400 : 3200);
      };
      const delay = isReduced() ? 0 : Math.max(0, 420 - (performance.now() - started));
      after(apply, delay);
    } catch (err) {
      const msg = String(err?.message || '');
      setClaimError(
        /already/i.test(msg)
          ? 'You already checked in today. Come back tomorrow for another reward!'
          : /player|member|not allowed|permission|denied/i.test(msg)
            ? 'Daily check-in is for player accounts only.'
            : "We couldn't check you in just now. Please try again in a moment."
      );
      setPhase('idle');
      if (/already/i.test(msg)) load();
    }
  }, [status, phase, after, flyCoins, load]);

  const back = () => {
    if (window.history.length > 1) router.back();
    else router.push('/app');
  };

  const loading = !status && !loadError;
  const P = doneToday;
  const mood = phase === 'opening' ? 'wow' : phase === 'reveal' ? 'star' : P ? 'happy' : 'sleep';
  const chestState = phase === 'opening' ? 'shake' : phase === 'reveal' || P ? 'open' : 'closed';
  const todayReward = status?.week?.find((d) => d.day === status.today)?.amount ?? null;
  const ctaLabel = phase === 'opening' ? 'Opening your gift…' : P ? 'Come back tomorrow' : 'Check in for today';
  const streak = Number(status?.streak || 0);
  const history = status?.history || [];
  const week = status?.week || [];

  return (
    <>
      <div className="dash ci">
        <header className="ci-head">
          <button type="button" className="ci-back" aria-label="Go back" onClick={back}>
            <BackIcon />
          </button>
          <div>
            <h1>Daily check-in</h1>
            <p>One free reward every day</p>
          </div>
        </header>

        {loadError ? (
          <div className="ci-card ci-err" role="alert">
            <Robot kind="nova" size={92} mood="dizzy" talk={false} />
            <b>We couldn't load your check-in</b>
            <p>Check your connection and try again.</p>
            <button type="button" className="ci-retry" onClick={load}>Try again</button>
          </div>
        ) : status ? (
          <div className="ci-grid">
            <div className="ci-col">
              <section className={`ci-hero ph-${phase}${P ? ' is-done' : ''}`} aria-label="Your check-in summary">
                <span className="ci-orb a" aria-hidden="true" />
                <span className="ci-orb b" aria-hidden="true" />
                <span className="ci-twinkle" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ '--i': i }} />)}
                </span>
                <div className="ci-stats">
                  <span className="ci-eye">Total days</span>
                  <div className="ci-total">
                    <b>{Math.round(total)}</b>
                    <span>{Math.round(status.total_days || 0) === 1 ? 'day' : 'days'}</span>
                  </div>
                  {P && todayReward !== null && phase === 'done' ? (
                    <span className="ci-got">✓ Checked in today · +{peso(todayReward)}</span>
                  ) : null}
                </div>
                <div className="ci-chips">
                  <span className={`ci-chip streak${streak > 0 ? ' on' : ''}`}>
                    <Flame streak={streak} />
                    <span><b>{Math.round(streakShown)}</b>-day streak</span>
                  </span>
                  <span className="ci-chip range">
                    <i aria-hidden="true">₱</i>
                    Daily reward: {peso(status.min)} – {peso(status.max)}
                  </span>
                </div>
                <div className="ci-stage">
                  <div className={`ci-bot${phase === 'reveal' ? ' jump' : ''}`}>
                    {mood === 'sleep' ? (
                      <span className="ci-zz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>
                    ) : null}
                    <Robot kind="nova" size={104} mood={mood} talk={false} />
                  </div>
                  <div className="ci-chest-wrap" ref={chestRef}>
                    <Chest state={chestState} onClick={claim} disabled={P || phase !== 'idle'} />
                    {revealKey > 0 && phase === 'reveal' ? (
                      <span className="ci-coins" aria-hidden="true" key={revealKey}>
                        {Array.from({ length: 12 }, (_, i) => (
                          <i
                            key={i}
                            style={{
                              '--a': `${-160 + (140 * i) / 11}deg`,
                              '--d': `${58 + (i % 3) * 16}px`,
                              '--t': `${18 * i}ms`,
                            }}
                          />
                        ))}
                      </span>
                    ) : null}
                  </div>
                </div>
                {phase === 'reveal' ? (
                  <div className="ci-reveal" role="status" aria-live="polite">
                    <small>You got</small>
                    <b>+{peso(revealShown)}</b>
                    <span>Added to your wallet</span>
                  </div>
                ) : null}
                {revealKey > 0 && phase === 'reveal' ? (
                  <div className="ci-confetti" aria-hidden="true" key={`c${revealKey}`}>
                    {Array.from({ length: 34 }, (_, i) => (
                      <i
                        key={i}
                        style={{
                          '--x': `${(37 * i) % 100}%`,
                          '--c': CONFETTI[i % CONFETTI.length],
                          '--r': `${(53 * i) % 360}deg`,
                          '--dl': `${(i % 7) * 60}ms`,
                          '--dr': `${1.6 + (i % 5) * 0.22}s`,
                          '--sw': `${(i % 3 - 1) * 26}px`,
                        }}
                      />
                    ))}
                  </div>
                ) : null}
              </section>

              <p className="ci-how">
                <span aria-hidden="true">✦</span>
                {' '}Check in once a day (Manila time) for a random {peso(status.min, { decimals: 0 })}–{peso(status.max, { decimals: 0 })} straight to your wallet. Miss a day and your streak starts over.
              </p>

              <section className="ci-card" aria-labelledby="ci-week-h">
                <div className="ci-sec-h">
                  <h2 id="ci-week-h">This week</h2>
                  <span>{week.filter((d) => d.amount !== null).length}/7 checked in</span>
                </div>
                <ol className="ci-week">
                  {week.map((d, i) => {
                    const isToday = d.day === status.today;
                    const got = d.amount !== null;
                    const state = got ? 'got' : isToday ? 'today' : d.day < status.today ? 'miss' : 'next';
                    return (
                      <li
                        key={d.day}
                        className={`ci-tile ${state}${isToday ? ' is-today' : ''}${stampDay === d.day ? ' stamp' : ''}`}
                        style={{ '--i': i }}
                        aria-label={`${DAYS[i]} ${dayOf(d.day)}: ${got ? `checked in, ${peso(d.amount)}` : isToday ? 'today, not checked in yet' : d.day < status.today ? 'missed' : 'upcoming'}`}
                      >
                        <span className="w">{isToday ? 'TODAY' : DAYS[i]}</span>
                        <span className="n">{dayOf(d.day)}</span>
                        <span className="m">
                          {got ? (
                            <>
                              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                                <circle cx="8" cy="8" r="8" />
                                <path d="M4.6 8.3l2.2 2.2 4.6-4.8" />
                              </svg>
                              <em>{peso(d.amount, d.amount % 1 ? 2 : 0)}</em>
                            </>
                          ) : isToday ? (
                            <em className="q">?</em>
                          ) : d.day < status.today ? (
                            <em className="x">–</em>
                          ) : (
                            <em className="f">·</em>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </section>

              <div className="ci-cta-wrap">
                <button
                  type="button"
                  className={`ci-cta${P ? ' wait' : ''}${phase === 'opening' ? ' busy' : ''}`}
                  onClick={claim}
                  disabled={P || phase !== 'idle'}
                  aria-live="polite"
                >
                  {P ? (
                    <>
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                        <circle cx="12" cy="13" r="8" />
                        <path d="M12 9v4l2.5 2M9 2h6" />
                      </svg>
                      <span>{ctaLabel}</span>
                      <b className="ci-cd">{fmtCountdown(countdown)}</b>
                    </>
                  ) : (
                    <>
                      <span className="ci-cta-ic" aria-hidden="true">🎁</span>
                      <span>{ctaLabel}</span>
                    </>
                  )}
                </button>
                {claimError ? <p className="ci-msg" role="alert">{claimError}</p> : null}
              </div>
            </div>

            <div className="ci-col">
              <section className={`ci-card ci-hist${histOpen ? ' open' : ''}`}>
                <button
                  type="button"
                  className="ci-hist-h"
                  aria-expanded={histOpen}
                  aria-controls="ci-hist-l"
                  onClick={() => setHistOpen((v) => !v)}
                >
                  <span className="ci-hist-ic" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="5" width="16" height="15" rx="3" />
                      <path d="M8 3v4M16 3v4M4 10h16" />
                    </svg>
                  </span>
                  <span className="t">
                    <b>Visit history</b>
                    <small>
                      {history.length
                        ? `${history.length} check-in${history.length === 1 ? '' : 's'} · ${peso(history.reduce((s, h) => s + Number(h.amount || 0), 0))} earned`
                        : 'No check-ins yet'}
                    </small>
                  </span>
                  <svg className="chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                <div className="ci-hist-body" id="ci-hist-l">
                  <div>
                    {history.length === 0 ? (
                      <div className="ci-empty">
                        <span aria-hidden="true">📅</span>
                        <b>Your first check-in is waiting</b>
                        <p>Every day you check in shows up here with the amount you got.</p>
                      </div>
                    ) : (
                      <ul className="ci-hist-l">
                        {history.map((h, i) => (
                          <li key={h.day} style={{ '--i': Math.min(i, 12) }}>
                            <span className="d">
                              <b>{dayOf(h.day)}</b>
                              <small>{DAYS[(new Date(`${h.day}T12:00:00Z`).getUTCDay() + 6) % 7]}</small>
                            </span>
                            <span className="t">
                              <b>
                                {h.day === status.today
                                  ? 'Today'
                                  : new Date(`${h.day}T00:00:00+08:00`).toLocaleDateString('en-PH', {
                                      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila',
                                    })}
                              </b>
                              <small>Daily check-in reward</small>
                            </span>
                            <span className="a">+{peso(h.amount)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </div>
        ) : loading ? (
          <CheckinSkeleton />
        ) : null}
      </div>

      {flies.length > 0 && typeof document !== 'undefined' ? createPortal(
        <div className="ci-fly-layer" aria-hidden="true">
          {flies.map((f) => (
            <span
              key={f.id}
              className={`ci-fly${f.land ? '' : ' fade'}`}
              style={{ left: `${f.x}px`, top: `${f.y}px`, '--dx': `${f.dx}px`, '--dy': `${f.dy}px`, '--dl': `${f.delay}ms` }}
            >
              <span className="y"><i>₱</i></span>
            </span>
          ))}
        </div>,
        document.body
      ) : null}
    </>
  );
}
