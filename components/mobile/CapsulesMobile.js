'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { useApi, api, toast, publishBalance, celebrate, reducedMotion } from '../ui.js';
import { peso, fmtDate } from '../../lib/format.js';
import { MSVG } from './msvgs.js';
import { useCapsuleMachine } from './capsuleMachine.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });

const ORIG_LABELS = [20, 50, 100, 200, 500, 1000, 2000, 3000];
const CAP_TEXT = [...MSVG.capsules[1].matchAll(/<text[^>]*class="cc-cap-t"[^>]*>([^<]*)<\/text>/g)]
  .map((m) => Number(String(m[1]).replace(/,/g, '')));

const PALETTE = [
  { c: '#3BB6FF', d: '#1C8AD1', img: 'sky' },
  { c: '#3DDC97', d: '#13A36C', img: 'mint' },
  { c: '#A78BFA', d: '#7656EC', img: 'lilac' },
  { c: '#FF7AB6', d: '#DE4A8C', img: 'pink' },
  { c: '#FF9F43', d: '#DA7410', img: 'orange' },
  { c: '#8B5CF6', d: '#6236DC', img: 'violet' },
  { c: '#FF5A6E', d: '#D3324A', img: 'red' },
];
const GOLD = { c: '#FFC23A', d: '#D98A00', img: 'gold' };

const REVEAL_MS = [850, 1200, 1700];
const COINS = [10, 16, 24];
const CONFETTI = [26, 44, 64];
const FIREWORKS = [0, 2, 4];
const CONFETTI_COLORS = ['#3BB6FF', '#8B5CF6', '#FFC23A', '#FF7AB6', '#3DDC97', '#FFFFFF'];
const FW_COLORS = ['#FFC23A', '#FF7AB6', '#3BB6FF', '#3DDC97', '#A78BFA'];
const FW_POS = [
  [22, 22],
  [78, 30],
  [50, 12],
  [14, 46],
  [86, 52],
];

const money = (n) => {
  const v = Number(n) || 0;
  return peso(v, { decimals: v % 1 ? 2 : 0 });
};

const capImg = (palette) => `/capsules/cap-${palette.img}.webp`;

const formatLabel = (n) => Number(n).toLocaleString('en-PH', { maximumFractionDigits: 2 });

function paletteFor(amount, uniqueAmounts) {
  const idx = uniqueAmounts.indexOf(Number(amount));
  if (idx < 0) return PALETTE[0];
  if (uniqueAmounts.length > 1 && idx === uniqueAmounts.length - 1) return GOLD;
  return PALETTE[idx % PALETTE.length];
}

function tierFor(amount, uniqueAmounts) {
  if (!uniqueAmounts.length) return 0;
  const value = Number(amount) || 0;
  if (value >= uniqueAmounts[uniqueAmounts.length - 1]) return 2;
  if (uniqueAmounts.length > 1 && value >= uniqueAmounts[uniqueAmounts.length - 2]) return 1;
  return 0;
}

function mappedAmount(orig, uniqueAmounts) {
  const idx = ORIG_LABELS.indexOf(orig);
  return uniqueAmounts.length
    ? uniqueAmounts[Math.min(Math.max(idx < 0 ? 0 : idx, 0), uniqueAmounts.length - 1)]
    : 0;
}

function capLabels(uniqueAmounts) {
  return CAP_TEXT.map((orig) => mappedAmount(orig, uniqueAmounts));
}

function machineMarkup(uniqueAmounts) {
  let html = MSVG.capsules[1];
  html = html.replace('<g transform="">', '<g class="cc-body" transform="">');
  html = html.replace(
    '<circle cx="150" cy="162.6" r="150" fill="url(#ccHalo)" opacity="0.000"></circle>',
    '<circle class="cc-halo" cx="150" cy="162.6" r="150" fill="url(#ccHalo)" opacity="0.000"></circle>'
  );
  html = html.replace(
    '<g transform="rotate(0.0 217.9 295)">',
    '<g class="cc-crank" transform="rotate(0.0 217.9 295)">'
  );
  html = html.replace(
    '<g opacity="0.000" fill="none" stroke-linecap="round" aria-hidden="true">',
    '<g class="cc-blur" opacity="0.000" fill="none" stroke-linecap="round" aria-hidden="true">'
  );
  html = html.replace(/<text([^>]*class="cc-cap-t"[^>]*)>([^<]*)<\/text>/g, (full, attrs, text) => {
    const orig = Number(String(text).replace(/,/g, ''));
    return `<text${attrs}>${formatLabel(mappedAmount(orig, uniqueAmounts))}</text>`;
  });
  return html;
}

function CapsulesSkeleton() {
  return (
    <div className="cc-grid" aria-busy="true" aria-label="Loading lucky capsules">
      <div className="cc-col">
        <div className="cc-sk cc-sk-hero" />
        <div className="cc-sk cc-sk-btn" />
      </div>
      <div className="cc-col">
        <div className="cc-sk cc-sk-card" />
        <div className="cc-sk cc-sk-card" />
      </div>
    </div>
  );
}

function RevealAmount({ amount, duration, reduced, onDone }) {
  const [display, setDisplay] = useState(reduced ? amount : 0);
  const doneRef = useRef(false);

  useEffect(() => {
    doneRef.current = false;
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      onDone?.();
    };
    if (reduced) {
      setDisplay(amount);
      finish();
      return undefined;
    }
    setDisplay(0);
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      if (p >= 1) {
        setDisplay(amount);
        finish();
        return;
      }
      setDisplay(Math.round(amount * (1 - Math.pow(1 - p, 3.4))));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount, duration, reduced]);

  return <b>+{money(display)}</b>;
}

export default function CapsulesMobile() {
  const router = useRouter();
  const { data, loading, error, reload, setData } = useApi('/api/capsules');

  const [phase, setPhase] = useState('idle');
  const [win, setWin] = useState(null);
  const [revealDone, setRevealDone] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const [busyError, setBusyError] = useState('');
  const [histOpen, setHistOpen] = useState(false);

  const timers = useRef([]);
  const pendingRef = useRef(new Set());
  const lock = useRef(false);
  const mounted = useRef(true);
  const skipRef = useRef(null);
  const skippedRef = useRef(false);
  const labelsRef = useRef([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const later = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  const waitFor = useCallback((ms) => new Promise((resolve) => {
    if (!mounted.current || ms <= 0) {
      resolve();
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      pendingRef.current.delete(finish);
      resolve();
    };
    pendingRef.current.add(finish);
    later(finish, ms);
  }), [later]);

  const waitSkippable = useCallback((ms) => new Promise((resolve) => {
    if (ms <= 0 || skippedRef.current || !mounted.current) {
      resolve();
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      skipRef.current = null;
      pendingRef.current.delete(finish);
      resolve();
    };
    skipRef.current = finish;
    pendingRef.current.add(finish);
    later(finish, ms);
  }), [later]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimers();
      skipRef.current = null;
      const pending = Array.from(pendingRef.current);
      pendingRef.current.clear();
      for (const resolve of pending) resolve();
    };
  }, [clearTimers]);

  const prizes = data?.prizes || [];
  const historyRows = useMemo(
    () => (data?.history || []).map((h) => ({
      id: h.id,
      day: h.day,
      label: h.label,
      amount: Number(h.prize ?? h.amount ?? 0) || 0,
      createdAt: h.created_at || h.day || '',
    })),
    [data?.history]
  );

  const uniqueAmounts = useMemo(
    () => [...new Set(prizes.map((p) => Number(p.amount)).filter((n) => Number.isFinite(n)))].sort((a, b) => a - b),
    [prizes]
  );

  const maxAmount = uniqueAmounts.length ? uniqueAmounts[uniqueAmounts.length - 1] : 0;
  const sortedPrizes = useMemo(
    () => [...prizes].sort((a, b) => Number(b.amount) - Number(a.amount)),
    [prizes]
  );

  const enabled = data?.enabled !== false;
  const spinningPhase = phase !== 'idle' && phase !== 'open';
  const spinsLeft = spinningPhase ? 0 : data?.spun ? 0 : 1;
  const canSpin = !!data && enabled && spinsLeft > 0 && (phase === 'idle' || phase === 'open');
  const rm = reducedMotion();

  const machineKey = uniqueAmounts.join(',');
  const machine = useCapsuleMachine(machineKey);

  useEffect(() => {
    labelsRef.current = capLabels(uniqueAmounts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [machineKey]);

  const winAmount = win ? Number(win.amount) || 0 : 0;
  const winTier = win ? tierFor(winAmount, uniqueAmounts) : 0;
  const winPalette = win ? paletteFor(winAmount, uniqueAmounts) : PALETTE[0];

  const machineHtml = useMemo(
    () => machineMarkup(uniqueAmounts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [machineKey]
  );

  function skipStage() {
    if ((phase === 'drop' || phase === 'rise') && skipRef.current) {
      skippedRef.current = true;
      skipRef.current();
    }
  }

  function revealWin(amount) {
    const tier = tierFor(amount, uniqueAmounts);
    setRevealKey((k) => k + 1);
    later(() => {
      if (!mounted.current) return;
      celebrate({ coins: true, count: 120 });
      toast(`You won ${peso(amount)}!`);
    }, REVEAL_MS[tier] + 150);
    later(() => {
      if (!mounted.current) return;
      setPhase((p) => (p === 'open' ? 'idle' : p));
      setWin(null);
      setRevealDone(false);
      setRevealKey(0);
    }, 5200 + 600 * (tier === 2 ? 1 : 0));
  }

  async function spin() {
    if (!canSpin || lock.current) return;
    lock.current = true;
    clearTimers();
    skippedRef.current = false;
    skipRef.current = null;
    setBusyError('');
    setWin(null);
    setRevealDone(false);
    setRevealKey(0);
    setPhase('spin');
    machine.start();
    const startedAt = performance.now();
    try {
      const res = await api('/api/capsules', { method: 'POST' });
      if (!mounted.current) return;
      const status = res?.status || null;
      const balance = res?.balance ?? status?.balance;
      const amount = Number(res?.amount ?? status?.today_prize ?? 0) || 0;
      const label = res?.label ?? status?.today_label ?? '';
      const tier = tierFor(amount, uniqueAmounts);
      if (res?.balance != null) publishBalance(res.balance, { animate: false });

      if (rm) {
        machine.stop();
        if (status) setData({ ...status, balance });
        setWin({ amount, label });
        setPhase('open');
        setRevealKey((k) => k + 1);
        setRevealDone(true);
        later(() => {
          if (!mounted.current) return;
          setPhase((p) => (p === 'open' ? 'idle' : p));
          setWin(null);
          setRevealDone(false);
          setRevealKey(0);
        }, 5200 + 600 * (tier === 2 ? 1 : 0));
        return;
      }

      await waitFor(Math.max(0, 1950 - (performance.now() - startedAt)));
      if (!mounted.current) return;
      machine.stop();
      const { i: l, exact } = machine.pick(labelsRef.current, amount);
      if (!exact && l >= 0) {
        labelsRef.current[l] = amount;
        const host = machine.hostRef.current;
        const cap = host?.querySelectorAll('.cc-cap')?.[l];
        const txt = cap?.querySelector('.cc-cap-t');
        if (txt) txt.textContent = formatLabel(amount);
      }
      setPhase('pick');
      machine.slowmo(740);
      if (l >= 0) machine.mark(l);
      await waitFor(320);
      if (!mounted.current) return;
      await machine.dropOut(l);
      if (!mounted.current) return;
      setWin({ amount, label });
      setPhase('drop');
      await waitSkippable(760);
      if (!mounted.current) return;
      if (!skippedRef.current) {
        setPhase('rise');
        await waitSkippable(680);
      }
      if (!mounted.current) return;
      skipRef.current = null;
      if (status) setData({ ...status, balance });
      setPhase('open');
      revealWin(amount);
    } catch (err) {
      if (!mounted.current) return;
      machine.stop();
      const message = err?.message || 'The machine jammed for a second. Please try again.';
      setBusyError(message);
      toast(message, 'error');
      setPhase('idle');
      setWin(null);
      setRevealDone(false);
      setRevealKey(0);
      reload({ silent: true });
    } finally {
      lock.current = false;
    }
  }

  const winTierNum = win ? tierFor(winAmount, uniqueAmounts) : 0;
  const winMood = winTierNum === 2 ? 'star' : winTierNum === 1 || winAmount >= 200 ? 'money' : 'laugh';
  const botMood =
    phase === 'spin' ? 'happy'
      : phase === 'pick' || phase === 'drop' || phase === 'rise' ? 'wow'
        : phase === 'open' ? winMood
          : data ? (spinsLeft > 0 ? 'happy' : 'wink') : 'idle';

  let sayText;
  if (phase === 'spin') sayText = 'Shake, shake!';
  else if (phase === 'pick') sayText = 'Ooh, that one!';
  else if (phase === 'drop') sayText = 'Here it comes!';
  else if (phase === 'rise') sayText = 'Open, open!';
  else if (phase === 'open') sayText = winTier === 2 ? 'JACKPOT!' : winTier === 1 ? 'Big win!' : 'Nice one!';
  else if (enabled) sayText = spinsLeft > 0 ? 'Spin me!' : 'Earn more spins!';
  else sayText = 'Back soon!';
  if (enabled && spinsLeft <= 0 && (phase === 'idle' || phase === 'open')) sayText = 'Out of spins';

  const botClass = phase === 'open' ? (winTier === 2 ? ' party' : ' jump')
    : phase === 'spin' ? ' lean'
      : phase === 'pick' ? ' peek'
        : phase === 'drop' || phase === 'rise' ? ' brace' : '';
  const showBurst = phase === 'open' && !!win;
  const openFx = phase === 'open' && !!win && revealKey > 0 && !rm;

  const earnedOwn = Number(data?.earned_own ?? 0) || 0;
  const earnedTeam = Number(data?.earned_team ?? 0) || 0;
  const totalEarned = earnedOwn + earnedTeam;
  const totalWon = historyRows.reduce((s, h) => s + h.amount, 0);
  const histSummary = historyRows.length
    ? `${historyRows.length} spin${historyRows.length === 1 ? '' : 's'} · ${peso(totalWon)} won`
    : 'No spins yet';
  const latest = historyRows[0] || null;

  const ctaClasses = `cc-cta${phase === 'idle' && !canSpin ? ' wait' : ''}${phase !== 'idle' && phase !== 'open' ? ' busy' : ''}`;

  return (
    <div className="dash cc">
      <header className="cc-head">
        <button
          type="button"
          className="cc-back"
          aria-label="Go back"
          onClick={() => (window.history.length > 1 ? router.back() : router.push('/app'))}
          {...raw(MSVG.capsules[0])}
        />
        <div>
          <h1>Lucky capsules</h1>
          <p>Spin to win cash prizes. Earn a spin with every bot you activate, and each time your team activates one.</p>
        </div>
      </header>

      {loading && !data ? (
        <CapsulesSkeleton />
      ) : error && !data ? (
        <div className="cc-card cc-err" role="alert">
          <Robot kind="nova" size={92} mood="dizzy" talk={false} />
          <b>We couldn't load the capsule machine</b>
          <p>Check your connection and try again.</p>
          <button type="button" className="cc-retry" onClick={() => reload()}>Try again</button>
        </div>
      ) : data ? (
        <div className="cc-grid">
          <div className="cc-col">
            <section
              className={`cc-hero ph-${phase}${phase === 'open' && win ? ` t${winTier}${winTier === 2 ? ' is-big' : ''}` : ''}`}
              aria-label="Capsule machine"
            >
              <span className="cc-orb a" aria-hidden="true" />
              <span className="cc-orb b" aria-hidden="true" />
              <div className="cc-chips">
                <span className={`cc-chip spins${spinsLeft > 0 ? ' on' : ''}`}>
                  <i aria-hidden="true">✦</i>Spins left: <b className="cc-num">{spinsLeft}</b>
                </span>
                <span className="cc-chip win">
                  <i aria-hidden="true">₱</i>Every spin wins
                </span>
              </div>
              <div className="cc-stage" onClick={skipStage}>
                <div className="cc-mach" ref={machine.hostRef}>
                  <div style={{ position: 'absolute', inset: 0 }} {...raw(machineHtml)} />
                  {win && (phase === 'drop' || phase === 'rise' || phase === 'open') ? (
                    <div className={`cc-pz ph-${phase}`} aria-hidden="true">
                      <span className="cc-pz-rays" />
                      <span className="cc-pz-charge" />
                      <div className="cc-pz-in">
                        <svg viewBox="-40 -40 80 80" className="cc-pz-glow">
                          <circle r="20" fill="#FFE58A" opacity=".95" />
                          <circle r="13" fill="#FFF7CF" />
                          <path d="M0-11l3 7 7.6.7-5.8 5 1.8 7.4L0 5.2l-6.6 3.9 1.8-7.4-5.8-5L-3-4z" fill="#FFC23A" />
                        </svg>
                        <span className="cc-pz-half cc-pz-bot">
                          <img src={capImg(winPalette)} alt="" draggable={false} />
                          <i />
                        </span>
                        <span className="cc-pz-half cc-pz-top">
                          <img src={capImg(winPalette)} alt="" draggable={false} />
                          <i />
                        </span>
                        <svg viewBox="0 0 100 100" className="cc-pz-crack">
                          <path d="M3 50L13 47 20 53 29 45 37 54 45 46 52 53 60 45 68 54 76 46 84 52 97 49" />
                        </svg>
                      </div>
                      <span className="cc-pz-flash" />
                      <span className="cc-pz-ring" />
                      <span className="cc-pz-ring r2" />
                    </div>
                  ) : null}
                  {win && phase === 'drop' && !rm ? (
                    <span className="cc-land" aria-hidden="true">
                      {[-1, -0.55, -0.15, 0.25, 0.65, 1].map((dx, t) => (
                        <i
                          key={t}
                          style={{
                            '--dx': `${46 * dx}px`,
                            '--s': `${0.75 + (t % 3) * 0.2}`,
                          }}
                        />
                      ))}
                      <b />
                    </span>
                  ) : null}
                  {openFx ? (
                    <span className="cc-coins" aria-hidden="true" key={`coins-${revealKey}`}>
                      {Array.from({ length: COINS[winTier] }, (_, t) => (
                        <i
                          key={t}
                          style={{
                            '--a': `${-172 + (164 * t) / (COINS[winTier] - 1)}deg`,
                            '--d': `${(64 + (t % 4) * 20) * (1 + 0.22 * winTier)}px`,
                            '--t': `${(t % 6) * 18}ms`,
                            '--sp': `${(t % 2 ? 1 : -1) * (360 + (t % 5) * 90)}deg`,
                          }}
                        />
                      ))}
                    </span>
                  ) : null}
                </div>
                {(phase === 'drop' || phase === 'rise') ? (
                  <span className="cc-skip" aria-hidden="true">Tap to skip</span>
                ) : null}
                <div className={`cc-bot${botClass}`}>
                  <span className="cc-say" aria-hidden="true">{sayText}</span>
                  <span className="cc-bot-in">
                    <Robot kind="nova" size={120} mood={botMood} talk={false} />
                  </span>
                </div>
              </div>

              {phase === 'open' && win ? (
                <div className={`cc-reveal${revealDone ? ' done' : ''}`} role="status" aria-live="polite">
                  <small>{winTier === 2 ? 'Jackpot!' : winTier === 1 ? 'Big win' : 'You won'}</small>
                  <RevealAmount
                    amount={winAmount}
                    duration={REVEAL_MS[winTier]}
                    reduced={rm}
                    onDone={() => { if (mounted.current) setRevealDone(true); }}
                  />
                  <span>Added to your wallet</span>
                </div>
              ) : null}

              {openFx ? (
                <div className="cc-confetti" aria-hidden="true" key={`confetti-${revealKey}`}>
                  {Array.from({ length: CONFETTI[winTier] }, (_, t) => (
                    <i
                      key={t}
                      style={{
                        '--x': `${(37 * t) % 100}%`,
                        '--c': CONFETTI_COLORS[t % CONFETTI_COLORS.length],
                        '--r': `${(53 * t) % 360}deg`,
                        '--dl': `${(t % 9) * 55}ms`,
                        '--dr': `${1.7 + (t % 5) * 0.24}s`,
                        '--sw': `${((t % 3) - 1) * 30}px`,
                      }}
                    />
                  ))}
                </div>
              ) : null}

              {openFx && winTier > 0 ? (
                <div className="cc-fw" aria-hidden="true" key={`fw-${revealKey}`}>
                  {Array.from({ length: FIREWORKS[winTier] }, (_, t) => (
                    <span
                      key={t}
                      style={{
                        '--x': `${FW_POS[t][0]}%`,
                        '--y': `${FW_POS[t][1]}%`,
                        '--dl': `${180 + 260 * t}ms`,
                        '--c': FW_COLORS[t],
                      }}
                    >
                      {Array.from({ length: 12 }, (_, k) => (
                        <i key={k} style={{ '--a': `${30 * k}deg` }} />
                      ))}
                    </span>
                  ))}
                </div>
              ) : null}

              {openFx && winTier === 2 ? (
                <span className="cc-jp" aria-hidden="true">JACKPOT</span>
              ) : null}

              {phase === 'open' && win && winTier > 0 ? (
                <span className="cc-flash" aria-hidden="true" />
              ) : null}

              {!enabled ? (
                <p className="cc-paused">Lucky capsules are paused right now.</p>
              ) : null}
            </section>

            {openFx && winTier > 0 ? (
              <span className={`cc-glow t${winTier}`} aria-hidden="true" key={`glow-${revealKey}`} />
            ) : null}

            <div className="cc-cta-wrap">
              {enabled && spinsLeft <= 0 && phase === 'idle' ? (
                <div className="cc-earn" role="group" aria-label="Earn more spins">
                  <Link className="cc-earn-main" href="/app/bots">
                    <b>Activate a bot</b>
                    <small>+1 spin every time</small>
                  </Link>
                  <Link className="cc-earn-alt" href="/app/referral">
                    <b>Invite friends</b>
                    <small>+1 when they activate</small>
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  className={ctaClasses}
                  onClick={spin}
                  disabled={!canSpin}
                  aria-live="polite"
                >
                  {phase === 'spin' ? (
                    <span>Spinning…</span>
                  ) : phase !== 'idle' && phase !== 'open' ? (
                    <span>Here it comes…</span>
                  ) : enabled ? (
                    spinsLeft > 0 ? (
                      <>
                        <span className="cc-cta-ic" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="20" height="20">
                            <circle cx="12" cy="12" r="9" fill="#fff" />
                            <path d="M3 12a9 9 0 0 1 18 0z" fill="#FF6B8B" />
                            <rect x="3" y="11" width="18" height="2" fill="#C2185B" opacity=".35" />
                          </svg>
                        </span>
                        <span>{phase === 'open' ? 'Spin again' : 'Spin'}</span>
                        {spinsLeft > 1 ? <em>×{spinsLeft}</em> : null}
                      </>
                    ) : (
                      <span>No spins left</span>
                    )
                  ) : (
                    <span>Paused</span>
                  )}
                </button>
              )}

              {busyError ? (
                <p className="cc-msg" role="alert">{busyError}</p>
              ) : null}

              {!busyError && phase === 'idle' && latest ? (
                <p className="cc-last">
                  Last spin: <b>+{money(latest.amount)}</b> · {fmtDate(latest.createdAt)}
                </p>
              ) : null}
            </div>
          </div>

          <div className="cc-col">
            <section className="cc-card" aria-labelledby="cc-more-h">
              <div className="cc-sec-h">
                <h2 id="cc-more-h">Get more spins</h2>
                <span>{totalEarned} earned</span>
              </div>
              <ul className="cc-ways">
                <li>
                  <span className="cc-way-ic own" aria-hidden="true" {...raw(MSVG.capsules[3])} />
                  <span className="t">
                    <b>Every activation</b>
                    <small>
                      Each bot you activate unlocks a spin (test-drive/demo bots don't count)
                      {earnedOwn > 0 ? ` · ${earnedOwn} so far` : ''}
                    </small>
                  </span>
                  <Link className="cc-go" href="/app/bots">
                    Bots <span aria-hidden="true">→</span>
                  </Link>
                </li>
                <li>
                  <span className="cc-way-ic team" aria-hidden="true" {...raw(MSVG.capsules[4])} />
                  <span className="t">
                    <b>Friends who activate</b>
                    <small>
                      Each member of your team, up to level 3, earns you a spin every time they activate a bot
                      {earnedTeam > 0 ? ` · ${earnedTeam} so far` : ''}
                    </small>
                  </span>
                  <Link className="cc-go" href="/app/referral">
                    Invite <span aria-hidden="true">→</span>
                  </Link>
                </li>
              </ul>
            </section>

            <section className="cc-card" aria-labelledby="cc-in-h">
              <div className="cc-sec-h">
                <h2 id="cc-in-h">In the machine</h2>
                <span>{prizes.length} prizes</span>
              </div>
              {maxAmount > 0 ? (
                <div className="cc-top">
                  <span className="cc-top-l">
                    <small>TOP PRIZE</small>
                    <b>{money(maxAmount)}</b>
                  </span>
                  <span className="cc-top-cap" aria-hidden="true">
                    <img src="/capsules/cap-gold.webp" alt="" width="52" height="52" />
                  </span>
                </div>
              ) : null}
              <ul className="cc-prizes">
                {sortedPrizes.map((p, i) => {
                  const amount = Number(p.amount) || 0;
                  const palette = paletteFor(amount, uniqueAmounts);
                  return (
                    <li key={`${amount}-${i}`} style={{ '--i': i }}>
                      <img className="cc-pz-img" src={capImg(palette)} alt="" width="34" height="34" />
                      <b className="a">{money(amount)}</b>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={`cc-card cc-hist${histOpen ? ' open' : ''}`}>
              <button
                type="button"
                className="cc-hist-h"
                aria-expanded={histOpen}
                aria-controls="cc-hist-l"
                onClick={() => setHistOpen((v) => !v)}
              >
                <span className="cc-hist-ic" aria-hidden="true" {...raw(MSVG.capsules[5])} />
                <span className="t">
                  <b>My spins</b>
                  <small>{histSummary}</small>
                </span>
                <span {...raw(MSVG.capsules[6])} />
              </button>
              <div className="cc-hist-body" id="cc-hist-l">
                <div>
                  {historyRows.length === 0 ? (
                    <div className="cc-empty">
                      <b>Your first capsule is waiting</b>
                      <p>Every spin shows up here with the prize it paid.</p>
                    </div>
                  ) : (
                    <ul className="cc-hist-l">
                      {historyRows.map((h, i) => {
                        const palette = paletteFor(h.amount, uniqueAmounts);
                        return (
                          <li key={h.id ?? `${h.createdAt}-${i}`} style={{ '--i': Math.min(i, 12) }}>
                            <span className="d" aria-hidden="true">
                              <svg viewBox="-12 -12 24 24" width="26" height="26">
                                <circle r="11" fill="#fff" />
                                <path d="M-11 0A11 11 0 0 1 11 0Z" fill={palette.c} />
                                <circle r="10.5" fill="none" stroke="rgba(30,30,80,.15)" />
                              </svg>
                            </span>
                            <span className="t">
                              <b>Lucky capsule</b>
                              <small>{fmtDate(h.createdAt)}</small>
                            </span>
                            <span className="a">+{money(h.amount)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      ) : (
        <CapsulesSkeleton />
      )}
    </div>
  );
}
