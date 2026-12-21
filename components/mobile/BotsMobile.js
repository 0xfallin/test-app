'use client';

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { api, toast, publishBalance, celebrate } from '../ui.js';
import { peso } from '../../lib/format.js';
import { ROBOT_META } from '../../lib/catalog.js';
import { setRobotTickerPaused } from '../robotCanvas/ticker.js';
import { MSVG } from './msvgs.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });

const TIERS = [
  { tier: 'Starter', sub: 'Where everyone begins' },
  { tier: 'Advanced', sub: 'Faster, bigger, smarter' },
  { tier: 'Premium', sub: 'The legendary fleet' },
];

const SPARKS = Array.from({ length: 14 }, (_, i) => ({
  a: (i / 14) * 360 + (i % 2 ? 9 : -6),
  d: 70 + ((37 * i) % 46),
  s: 0.6 + ((13 * i) % 7) / 10,
}));

const money0 = (v) => peso(v, { decimals: 0 });
const money2 = (v) => peso(v, { decimals: 2 });
const plusMoney2 = (v) => `+${peso(v, { decimals: 2 })}`;
const daysText = (v) => `${Math.round(Number(v) || 0)} days`;

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduce;
}

let scrollingUntil = 0;
let fastScrollUntil = 0;
let lastScrollAt = 0;

function isFastScrolling() {
  return performance.now() < fastScrollUntil;
}

function useReveal() {
  const ref = useRef(null);
  const seenRef = useRef(false);
  const nearRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const apply = () => {
      el.classList.toggle('is-vis', seenRef.current);
      el.classList.toggle('is-near', nearRef.current);
    };
    if (typeof IntersectionObserver === 'undefined') {
      seenRef.current = true;
      nearRef.current = true;
      apply();
      el.dispatchEvent(new Event('sr-seen'));
      return undefined;
    }

    const seenIO = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !seenRef.current) {
          seenRef.current = true;
          if (isFastScrolling()) el.classList.add('is-instant');
          el.classList.add('is-vis');
          el.dispatchEvent(new Event('sr-seen'));
          seenIO.disconnect();
        }
      },
      { threshold: 0.22 },
    );
    const nearIO = new IntersectionObserver(
      ([entry]) => {
        nearRef.current = entry.isIntersecting;
        el.classList.toggle('is-near', nearRef.current);
      },
      { rootMargin: '140px 0px' },
    );

    seenIO.observe(el);
    nearIO.observe(el);
    return () => {
      seenIO.disconnect();
      nearIO.disconnect();
    };
  }, []);

  // React may rewrite className when charging/done state changes; restore the
  // observer-managed classes before paint without re-rendering the card.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.toggle('is-vis', seenRef.current);
    el.classList.toggle('is-near', nearRef.current);
  });

  return ref;
}

function Num({ to, reduce = false, format = money0, dur = 950, delay = 0 }) {
  const rootRef = useRef(null);
  const liveRef = useRef(null);
  const finalText = format(to);

  useEffect(() => {
    const el = liveRef.current;
    const card = rootRef.current?.closest('.sr-card');
    if (!el || !card) return undefined;

    let raf = 0;
    let timer = 0;
    let startAt = 0;
    let done = false;
    el.textContent = finalText;

    if (reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const step = (now) => {
      if (!startAt) startAt = now;
      if (isFastScrolling() || performance.now() < scrollingUntil) {
        el.textContent = finalText;
        done = true;
        return;
      }
      const p = Math.min(1, (now - startAt) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = p >= 1 ? finalText : format(to * eased);
      if (p < 1) raf = requestAnimationFrame(step);
      else done = true;
    };

    const start = () => {
      if (done) return;
      card.removeEventListener('sr-seen', start);
      if (card.classList.contains('is-instant') || isFastScrolling() || performance.now() < scrollingUntil) {
        done = true;
        el.textContent = finalText;
        return;
      }
      el.textContent = format(0);
      timer = setTimeout(() => {
        if (isFastScrolling() || performance.now() < scrollingUntil) {
          done = true;
          el.textContent = finalText;
          return;
        }
        raf = requestAnimationFrame(step);
      }, delay);
    };

    if (card.classList.contains('is-vis')) start();
    else card.addEventListener('sr-seen', start);

    return () => {
      card.removeEventListener('sr-seen', start);
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [to, dur, delay, reduce, format, finalText]);

  return (
    <span className="sr-num" ref={rootRef}>
      <span className="sr-num-ghost" aria-hidden="true">{finalText}</span>
      <span ref={liveRef} className="sr-num-live" aria-hidden="true">{finalText}</span>
      <span className="sr-sr">{finalText}</span>
    </span>
  );
}

function Stage({ p, meta, feat, ribbon, charging, done }) {
  const tiltRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  function onPointerMove(e) {
    if (e.pointerType !== 'mouse' || !tiltRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!tiltRef.current) return;
      tiltRef.current.style.setProperty('--px', px.toFixed(3));
      tiltRef.current.style.setProperty('--py', py.toFixed(3));
    });
  }

  function onPointerLeave() {
    cancelAnimationFrame(rafRef.current);
    if (!tiltRef.current) return;
    tiltRef.current.style.setProperty('--px', '0');
    tiltRef.current.style.setProperty('--py', '0');
  }

  const size = feat ? 180 : 108;

  return (
    <div className="sr-stage" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <span className="sr-grid" aria-hidden="true" />
      <span className="sr-glow" aria-hidden="true" />
      <span className="sr-rings" aria-hidden="true"><i /><i /></span>
      <span className="sr-pad" aria-hidden="true" />
      <span className="sr-wave" aria-hidden="true" />
      <span className="sr-lv">
        <span className="msvg" {...raw(MSVG.bots[5])} />L{p.level}
      </span>
      {ribbon ? <span className="sr-ribbon">{ribbon}</span> : null}
      <div className="sr-bot">
        <div className="sr-tilt" ref={tiltRef}>
          <Robot
            kind={p.kind}
            size={size}
            talk
            mood={charging || done ? 'star' : 'work'}
            glow={meta.glow}
            style={{ width: size, height: Math.round((size * 260 / 240) * 100) / 100 }}
          />
        </div>
      </div>
      {charging || done ? (
        <span className="sr-burst" aria-hidden="true">
          {SPARKS.map((s, i) => (
            <i
              key={i}
              style={{
                '--ang': `${s.a}deg`,
                '--dist': `${feat ? s.d : Math.round(0.7 * s.d)}px`,
                '--sc': s.s,
                '--dl': `${(i % 5) * 40}ms`,
              }}
            />
          ))}
        </span>
      ) : null}
    </div>
  );
}

const PlanCard = memo(function PlanCard({
  p, idx, feat, ribbon, href, charging, done,
  maxDaily, maxTotal, maxDays, reduce, onActivate, onCardClick,
}) {
  const cardRef = useReveal();
  const meta = ROBOT_META[p.kind] || ROBOT_META.nova;
  const priceTo = Number(p.min_amount) || 0;
  const dailyTo = Number(p.daily_min) || 0;
  const totalTo = Number(p.total_min) || 0;
  const worksTo = Number(p.days) || 0;
  const cardStyle = { '--sr-a': p.color_a || meta.a, '--sr-b': p.color_b || meta.b, '--i': idx };
  // Keep the React className constant so re-renders (charging/done) never strip
  // the observer-managed is-vis/is-near classes and restart reveal animations.
  const cardClass = `sr-card ${feat ? 'sr-feat' : 'sr-mini'}`;

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (charging || done) el.classList.add('is-settled');
    el.classList.toggle('is-charging', charging);
    el.classList.toggle('is-go', done);
  }, [cardRef, charging, done]);

  if (feat) {
    const tiles = [
      {
        label: 'Daily output',
        to: dailyTo,
        format: money2,
        m: dailyTo / maxDaily,
        w: money2(dailyTo).length,
      },
      {
        label: 'Works',
        to: worksTo,
        format: daysText,
        m: worksTo / maxDays,
        w: daysText(worksTo).length,
      },
      {
        label: 'Total output',
        to: totalTo,
        format: money2,
        m: totalTo / maxTotal,
        w: money2(totalTo).length,
      },
    ];

    return (
      <article
        ref={cardRef}
        className={cardClass}
        aria-labelledby={`sr-n-${p.kind}`}
        style={cardStyle}
        onClick={(e) => onCardClick(e, p, charging || done)}
      >
        <Stage p={p} meta={meta} feat ribbon={ribbon} charging={charging} done={done} />
        <div className="sr-body">
          <div className="sr-title">
            <div>
              <h3 id={`sr-n-${p.kind}`}>
                <Link className="sr-name" aria-label={`${p.name} level ${p.level}, see details`} href={href}>
                  {p.name}
                  <span>· L{p.level}</span>
                  <span className="msvg" {...raw(MSVG.bots[6])} />
                </Link>
              </h3>
              <em>{p.tagline}</em>
            </div>
            <div className="sr-price">
              <small>price</small>
              <b><Num to={priceTo} reduce={reduce} format={money0} delay={180} dur={1100} /></b>
            </div>
          </div>
          <p className="sr-sty">{p.blurb}</p>
          <div className="sr-tiles">
            {tiles.map((tile, j) => (
              <div
                key={tile.label}
                className="sr-tile"
                style={{ '--j': j, '--m': Math.max(0.06, tile.m).toFixed(3), '--w': tile.w }}
              >
                <small>{tile.label}</small>
                <b><Num to={tile.to} reduce={reduce} format={tile.format} delay={320 + j * 80} /></b>
                <span className="sr-meter" aria-hidden="true"><i /></span>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="sr-cta"
            onClick={(e) => { e.stopPropagation(); onActivate(p, e.currentTarget); }}
            disabled={charging || done}
            aria-busy={charging || undefined}
          >
            <span className="sr-cta-fill" aria-hidden="true" />
            <span className="sr-cta-sheen" aria-hidden="true" />
            <span className="sr-cta-lbl">
              <span className="l-idle">Activate this bot</span>
              <span className="l-charge" aria-hidden="true">Powering up<span className="sr-dots"><i /><i /><i /></span></span>
              <span className="l-go" aria-hidden="true">{p.name} is ready!</span>
            </span>
            <span className="sr-cta-ar" aria-hidden="true">
              <span className="msvg" {...raw(MSVG.bots[7])} />
            </span>
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      ref={cardRef}
      className={cardClass}
      aria-labelledby={`sr-n-${p.kind}`}
      style={cardStyle}
      onClick={(e) => onCardClick(e, p, charging || done)}
    >
      <div className="sr-mini-in">
        <Stage p={p} meta={meta} ribbon={ribbon} charging={charging} done={done} />
        <div className="sr-body">
          <h3 id={`sr-n-${p.kind}`}>
            <Link className="sr-name" aria-label={`${p.name} level ${p.level}, see details`} href={href}>
              {p.name}
              <span>· L{p.level}</span>
              <span className="msvg" {...raw(MSVG.bots[6])} />
            </Link>
          </h3>
          <p className="sr-mini-day">
            <Num to={dailyTo} reduce={reduce} format={plusMoney2} delay={260} />
            <small>/day</small>
          </p>
          <p className="sr-mini-works">
            <span className="msvg" {...raw(MSVG.bots[10])} />
            Works {p.days} days
          </p>
          <div className="sr-mini-foot">
            <span className="sr-mini-lbl">
              <span className="l-idle">
                <small>price</small>
                <b><Num to={priceTo} reduce={reduce} format={money0} delay={180} dur={1100} /></b>
              </span>
              <span className="l-charge" aria-hidden="true">Powering up<span className="sr-dots"><i /><i /><i /></span></span>
              <span className="l-go" aria-hidden="true">Ready!</span>
            </span>
            <button
              type="button"
              className="sr-go"
              aria-label={`Activate ${p.name}, ${money0(priceTo)}`}
              onClick={(e) => { e.stopPropagation(); onActivate(p, e.currentTarget); }}
              disabled={charging || done}
              aria-busy={charging || undefined}
            >
              <span className="sr-go-fill" aria-hidden="true" />
              <span className="msvg" {...raw(MSVG.bots[7])} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});

function uniqueMax(plans, score) {
  if (!plans.length) return null;
  const max = Math.max(...plans.map(score));
  const winners = plans.filter((p) => Math.abs(score(p) - max) < 1e-9);
  return winners.length === 1 ? winners[0].id : null;
}

export default function BotsMobile({ data, activeCount = 0 }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const plans = data?.plans || [];

  const [walletBalance, setWalletBalance] = useState(() => Number(data?.balance || 0));
  const [sheetPlan, setSheetPlan] = useState(null);
  const [active, setActive] = useState('Starter');
  const [indicator, setIndicator] = useState(null);
  const [stuck, setStuck] = useState(false);
  const [chargingId, setChargingId] = useState(null);
  const [doneId, setDoneId] = useState(null);
  const [portalEl, setPortalEl] = useState(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  const rootRef = useRef(null);
  const sheetRef = useRef(null);
  const lastFocusRef = useRef(null);
  const barRef = useRef(null);
  const trackRef = useRef(null);
  const refreshRef = useRef(null);
  const chipRefs = useRef({});
  const secRefs = useRef({});
  const lockRef = useRef(null);
  const unlockTimer = useRef(null);
  const timers = useRef([]);
  const busyRef = useRef(false);
  const payingRef = useRef(false);

  useEffect(() => {
    setWalletBalance(Number(data?.balance || 0));
  }, [data?.balance]);

  useEffect(() => {
    const onBalance = (e) => {
      if (e?.detail?.balance != null) setWalletBalance(Number(e.detail.balance));
    };
    window.addEventListener('etx:balance', onBalance);
    return () => window.removeEventListener('etx:balance', onBalance);
  }, []);

  const groups = useMemo(() => TIERS.map(({ tier, sub }) => {
    const list = plans.filter((p) => p.tier === tier).sort((a, b) => a.level - b.level);
    return { tier, sub, plans: list };
  }).filter((g) => g.plans.length), [plans]);

  const groupsKey = groups.map((g) => `${g.tier}:${g.plans.length}`).join('|');

  const ribbons = useMemo(() => {
    const map = {};
    const top = uniqueMax(plans, (p) => Number(p.daily_min) || 0);
    if (top) map[top] = 'Top daily output';
    const low = uniqueMax(plans, (p) => -(Number(p.min_amount) || 0));
    if (low && !map[low]) map[low] = 'Lowest entry';
    return map;
  }, [plans]);

  const maxDaily = useMemo(() => Math.max(1, ...plans.map((p) => Number(p.daily_min) || 0)), [plans]);
  const maxTotal = useMemo(() => Math.max(1, ...plans.map((p) => Number(p.total_min) || 0)), [plans]);
  const maxDays = useMemo(() => Math.max(1, ...plans.map((p) => Number(p.days) || 0)), [plans]);

  useEffect(() => {
    if (!groups.length) return;
    if (!groups.some((g) => g.tier === active)) setActive(groups[0].tier);
  }, [groupsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setPortalEl(rootRef.current?.closest('.etx-orig') || document.body);
  }, []);

  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    clearTimeout(unlockTimer.current);
    setRobotTickerPaused(false);
  }, []);

  // Sliding pill geometry: measure the active chip directly (like the original
  // showroom) and follow chip/track resizes, so the pill always eases smoothly
  // to the exact chip bounds instead of caching geometry that can drift.
  useLayoutEffect(() => {
    const chip = chipRefs.current[active];
    const track = trackRef.current;
    if (!chip || !track) return undefined;
    const apply = () => {
      const x = chip.offsetLeft;
      const w = chip.offsetWidth;
      setIndicator((prev) => (prev && prev.x === x && prev.w === w ? prev : { x, w }));
    };
    apply();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(apply) : null;
    if (ro) {
      ro.observe(chip);
      ro.observe(track);
    }
    if (track.scrollWidth > track.clientWidth) {
      track.scrollTo({ left: chip.offsetLeft - 12, behavior: reduce ? 'auto' : 'smooth' });
    }
    return () => ro?.disconnect();
  }, [active, reduce, groupsKey]);

  // Sticky-bar state + scroll-spy tier highlight, using the original rAF
  // pipeline and live rect reads (no cache to go stale while scrolling).
  useEffect(() => {
    if (!groups.length) return undefined;
    let raf = 0;
    let resumeRaf = 0;
    let scrollTick = 0;
    let resumedTick = 0;

    const update = () => {
      raf = 0;
      const bar = barRef.current;
      if (!bar) return;
      const stickyTop = parseFloat(getComputedStyle(bar).top) || 0;
      const barRect = bar.getBoundingClientRect();
      setStuck(barRect.top <= stickyTop + 0.5 && window.scrollY > 8);
      if (lockRef.current) return;
      const threshold = barRect.bottom + 48;
      let current = groups[0].tier;
      for (const g of groups) {
        const el = secRefs.current[g.tier];
        if (el && el.getBoundingClientRect().top <= threshold) current = g.tier;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6) {
        current = groups[groups.length - 1].tier;
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    refreshRef.current = schedule;

    const releaseLock = () => {
      if (!lockRef.current) return;
      lockRef.current = null;
      clearTimeout(unlockTimer.current);
      schedule();
    };
    const onKeyScroll = (e) => {
      if (e.defaultPrevented) return;
      if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) return;
      releaseLock();
    };

    const resumeTicker = () => {
      resumeRaf = 0;
      if (scrollTick !== resumedTick) {
        resumedTick = scrollTick;
        lastScrollAt = performance.now();
        resumeRaf = requestAnimationFrame(resumeTicker);
        return;
      }
      if (performance.now() - lastScrollAt < 140) {
        resumeRaf = requestAnimationFrame(resumeTicker);
        return;
      }
      scrollingUntil = 0;
      fastScrollUntil = 0;
      setRobotTickerPaused(false);
    };

    const onScroll = () => {
      // Pause canvas repaints, reveal/count-up animations and other main-thread
      // work while the page is scrolling; they resume once scrolling settles.
      scrollTick += 1;
      const now = performance.now();
      lastScrollAt = now;
      fastScrollUntil = now + 160;
      setRobotTickerPaused(true);
      scrollingUntil = now + 140;
      if (!resumeRaf) resumeRaf = requestAnimationFrame(resumeTicker);
      schedule();
    };
    const onScrollEnd = () => {
      if (!lockRef.current) return;
      lockRef.current = null;
      clearTimeout(unlockTimer.current);
      schedule();
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('scrollend', onScrollEnd);
    // Manual scroll intent releases a tab-tap scroll lock immediately so the
    // highlight follows the user instead of staying on the tapped tier.
    window.addEventListener('wheel', releaseLock, { passive: true });
    window.addEventListener('touchstart', releaseLock, { passive: true });
    window.addEventListener('pointerdown', releaseLock, { passive: true });
    window.addEventListener('keydown', onKeyScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (resumeRaf) cancelAnimationFrame(resumeRaf);
      refreshRef.current = null;
      scrollingUntil = 0;
      fastScrollUntil = 0;
      setRobotTickerPaused(false);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('wheel', releaseLock);
      window.removeEventListener('touchstart', releaseLock);
      window.removeEventListener('pointerdown', releaseLock);
      window.removeEventListener('keydown', onKeyScroll);
    };
  }, [groupsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!sheetPlan) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); }
      if (e.key === 'Tab' && sheetRef.current) {
        const items = [...sheetRef.current.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')]
          .filter((el) => !el.disabled);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    const focusTimer = requestAnimationFrame(() => {
      const node = sheetRef.current;
      if (node && !node.contains(document.activeElement)) {
        const first = node.querySelector('button, a[href]');
        if (first) first.focus({ preventScroll: true });
      }
    });
    return () => {
      cancelAnimationFrame(focusTimer);
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheetPlan]); // eslint-disable-line react-hooks/exhaustive-deps

  const openSheet = useCallback((p) => {
    setPayError('');
    setSheetPlan(p);
  }, []);

  const closeSheet = useCallback(() => {
    if (payingRef.current) return;
    busyRef.current = false;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setSheetPlan(null);
    setChargingId(null);
    setDoneId(null);
    setPayError('');
    const prev = lastFocusRef.current;
    lastFocusRef.current = null;
    if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
      requestAnimationFrame(() => { try { prev.focus({ preventScroll: true }); } catch {} });
    }
  }, []);

  function goTier(tier) {
    const el = secRefs.current[tier];
    const bar = barRef.current;
    if (!el || !bar) { setActive(tier); return; }
    const stickyTop = parseFloat(getComputedStyle(bar).top) || 0;
    const top = el.getBoundingClientRect().top + window.scrollY - stickyTop - bar.offsetHeight - 10;
    lockRef.current = tier;
    setActive(tier);
    clearTimeout(unlockTimer.current);
    unlockTimer.current = setTimeout(() => {
      if (!lockRef.current) return;
      lockRef.current = null;
      refreshRef.current?.();
    }, 1100);
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'instant' : 'smooth' });
  }

  function onChipKey(e, idx) {
    let target = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = groups[(idx + 1) % groups.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = groups[(idx - 1 + groups.length) % groups.length];
    else if (e.key === 'Home') target = groups[0];
    else if (e.key === 'End') target = groups[groups.length - 1];
    if (!target) return;
    e.preventDefault();
    goTier(target.tier);
    chipRefs.current[target.tier]?.focus({ preventScroll: true });
  }

  const openDetails = useCallback((p) => {
    try { sessionStorage.setItem('bd-from-showroom', p.kind); } catch {}
    router.push(`/app/bots/${p.kind}`);
  }, [router]);

  const onCardClick = useCallback((e, p, busy) => {
    if (busy) return;
    const target = e.target;
    if (target.closest?.('button, a, [data-part], .rb-bubble')) return;
    if (window.getSelection?.()?.toString()) return;
    openDetails(p);
  }, [openDetails]);

  const activate = useCallback((p, trigger) => {
    if (busyRef.current) return;
    // The CTA disables itself while charging, which drops focus; remember the
    // trigger so closing the sheet can return keyboard focus to it.
    if (trigger) lastFocusRef.current = trigger;
    if (reduce) {
      openSheet(p);
      return;
    }

    busyRef.current = true;
    setChargingId(p.id);
    setDoneId(null);
    try { navigator.vibrate?.(14); } catch {}

    timers.current.push(setTimeout(() => {
      setChargingId(null);
      setDoneId(p.id);
    }, 640));
    timers.current.push(setTimeout(() => {
      openSheet(p);
    }, 820));
  }, [reduce, openSheet]);

  const activateFromWallet = useCallback(async () => {
    if (!sheetPlan || payingRef.current) return;
    if (walletBalance < Number(sheetPlan.min_amount)) return;
    const plan = sheetPlan;
    payingRef.current = true;
    setPaying(true);
    setPayError('');
    try {
      const res = await api('/api/positions/buy', {
        method: 'POST',
        body: { planId: plan.id, amount: Number(plan.min_amount) },
      });
      if (res?.balance != null) {
        setWalletBalance(Number(res.balance));
        publishBalance(res.balance);
      }
      celebrate({ coins: true, count: 100 });
      toast(`${plan.name} robot activated from your wallet!`);
      payingRef.current = false;
      setPaying(false);
      closeSheet();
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
  }, [sheetPlan, walletBalance, closeSheet, router]);

  const sheetMeta = sheetPlan ? ROBOT_META[sheetPlan.kind] || ROBOT_META.nova : null;
  const minDeposit = Number(data?.settings?.min_deposit || 100);
  const shortfall = sheetPlan ? Math.max(0, Number(sheetPlan.min_amount) - walletBalance) : 0;
  const topupAmt = sheetPlan ? Math.max(Math.ceil(shortfall), minDeposit) : 0;

  return (
    <>
      <div className={`dash sr2${stuck ? ' is-stuck' : ''}`} ref={rootRef}>
        <header className="sr-head">
          <span className="sr-eye">
            <i />
            {plans.length} bots on the floor
          </span>
          <h1>Bot <em>showroom</em></h1>
          <p>Tap a bot to see how it works. Tap the robot to say hi.</p>
          <Link className="sr-fleet" aria-label={`My fleet, ${activeCount} working`} href="/app/positions">
            <span className="sr-fleet-ic" aria-hidden="true">
              <span className="msvg" {...raw(MSVG.bots[0])} />
            </span>
            My fleet
            <span className="sr-fleet-n">{activeCount}</span>
            <span className="sr-fleet-ar" aria-hidden="true">→</span>
          </Link>
        </header>

        <div className="sr-bar" ref={barRef}>
          <span className="sr-mini-t" aria-hidden="true">Bot showroom</span>
          <div
            className="sr-track"
            ref={trackRef}
            role="tablist"
            aria-label="Bot tiers"
            data-ready={indicator ? '' : undefined}
          >
            <span
              className="sr-ind"
              aria-hidden="true"
              style={indicator ? { transform: `translateX(${indicator.x}px)`, width: indicator.w } : undefined}
            />
            {groups.map((g, gi) => {
              const first = g.plans[0];
              const meta = ROBOT_META[first.kind] || ROBOT_META.nova;
              const on = active === g.tier;
              return (
                <button
                  key={g.tier}
                  ref={(el) => { chipRefs.current[g.tier] = el; }}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={`tier-${g.tier.toLowerCase()}`}
                  aria-label={`${g.tier} bots`}
                  tabIndex={on ? 0 : -1}
                  className={`sr-chip${on ? ' on' : ''}`}
                  onClick={() => goTier(g.tier)}
                  onKeyDown={(e) => onChipKey(e, gi)}
                >
                  <span className="sr-chip-bot" aria-hidden="true">
                    <Robot kind={first.kind} size={24} glow={meta.glow} style={{ width: 24, height: 26 }} />
                  </span>
                  <span>{g.tier}<span className="sr-sfx">bots</span></span>
                  <span className="sr-chip-n" aria-hidden="true">{g.plans.length}</span>
                </button>
              );
            })}
          </div>
          <Link
            className="sr-mini-fleet"
            tabIndex={stuck ? 0 : -1}
            aria-hidden={!stuck}
            aria-label="My fleet"
            href="/app/positions"
          >
            <span className="msvg" {...raw(MSVG.bots[0])} />
            <b>{activeCount}</b>
          </Link>
        </div>

        {groups.map((g) => {
          const prices = g.plans.map((p) => Number(p.min_amount) || 0);
          const minP = Math.min(...prices);
          const maxP = Math.max(...prices);
          const range = minP === maxP ? money0(minP) : `${money0(minP)} – ${money0(maxP)}`;

          return (
            <section
              key={g.tier}
              id={`tier-${g.tier.toLowerCase()}`}
              className="sr-sec"
              ref={(el) => { secRefs.current[g.tier] = el; }}
              aria-labelledby={`sr-h-${g.tier}`}
            >
              <div className="sr-sec-h">
                <div>
                  <h2 id={`sr-h-${g.tier}`}>{g.tier} bots</h2>
                  <small>{g.sub}</small>
                </div>
                <span className="sr-range">{range}</span>
              </div>
              <div className="sr-list" data-n={g.plans.length} data-m={Math.max(0, g.plans.length - 1)}>
                {g.plans.map((p, idx) => (
                  <PlanCard
                    key={p.id}
                    p={p}
                    idx={idx}
                    feat={idx === 0}
                    ribbon={ribbons[p.id] || null}
                    href={`/app/bots/${p.kind}`}
                    charging={chargingId === p.id}
                    done={doneId === p.id}
                    maxDaily={maxDaily}
                    maxTotal={maxTotal}
                    maxDays={maxDays}
                    reduce={reduce}
                    onActivate={activate}
                    onCardClick={onCardClick}
                  />
                ))}
              </div>
            </section>
          );
        })}

        <p className="sr-note">
          Every bot pays the same fixed amount every day for {plans[0]?.days || 200} days, then its run ends. The total output is the whole payout. The exact schedule is shown before you confirm.
        </p>
      </div>

      {sheetPlan && sheetMeta && portalEl ? createPortal(
        <div className="sr-ov" onClick={closeSheet}>
          <div className="sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-labelledby="stitle" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grab" aria-hidden="true" />
            <div className="sheet-h">
              <button type="button" className="btn sm" onClick={closeSheet} disabled={paying}>← Back</button>
              <button type="button" className="btn sm" aria-label="Close" onClick={closeSheet} disabled={paying}>✕</button>
            </div>
            <h3 id="stitle" className="sheet-title">Activate {sheetPlan.name}</h3>
            <div className="cs-hero" style={{ '--cs-a': sheetPlan.color_a || sheetMeta.a, '--cs-b': sheetPlan.color_b || sheetMeta.b }}>
              <span className="cs-bot">
                <Robot kind={sheetPlan.kind} size={78} talk glow={sheetMeta.glow} style={{ width: 78, height: 84.5 }} />
              </span>
              <div className="cs-info">
                <div className="cs-top">
                  <span className="cs-name">{sheetPlan.name} · Level {sheetPlan.level}</span>
                  <button type="button" className="cs-change" onClick={closeSheet} disabled={paying}>Change bot</button>
                </div>
                <b className="cs-price ms-num">{money0(sheetPlan.min_amount)}</b>
                <span className="cs-daily ms-num">{money2(sheetPlan.daily_min)} every day · {sheetPlan.days} days</span>
                <span className="cs-total">Total output <b className="ms-num">{money2(sheetPlan.total_min)}</b></span>
              </div>
            </div>
            <p className="cs-short ms-num">
              Usable for a robot: {money2(walletBalance)}.
              {shortfall > 0
                ? ` ${money2(shortfall)} short. Top up at least ${money0(topupAmt)}, then activate ${sheetPlan.name} from your wallet.`
                : ` You have enough wallet balance to activate ${sheetPlan.name}.`}
            </p>
            <div className="ms-cta">
              {payError ? <p className="err" id="spay-err" role="alert">{payError}</p> : null}
              {shortfall > 0 ? (
                <Link
                  href={`/app/topup?plan=${sheetPlan.id}&amount=${topupAmt}`}
                  className="btn primary full lg-btn"
                  onClick={closeSheet}
                >
                  Top up {money0(topupAmt)} to activate {sheetPlan.name}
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
                  aria-describedby={payError ? 'spay-err' : undefined}
                >
                  {paying ? `Activating ${sheetPlan.name}…` : `Activate ${sheetPlan.name} · ${money0(sheetPlan.min_amount)}`}
                </button>
              )}
            </div>
          </div>
        </div>,
        portalEl,
      ) : null}
    </>
  );
}
