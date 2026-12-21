'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '../icons.js';
import Robot from '../Robot.js';
import { peso } from '../../lib/format.js';
import { ROBOT_META } from '../../lib/catalog.js';
import { useNow } from '../ui.js';
import { MSVG } from './msvgs.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
const DAY_MS = 86400000;
const PLAN_FROM = {
  sprout: 300, radar: 800, zippy: 1500, forge: 3000,
  volt: 5000, nova: 8000, titan: 12000, admiral: 20000,
};

function signedPeso(v) {
  const n = Number(v) || 0;
  return (n > 0 ? '+' : n < 0 ? '−' : '') + peso(Math.abs(n));
}

function countdown(ms) {
  if (!(ms > 0)) return '00:00:00';
  const t = Math.floor(ms / 1000);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const p = (x) => String(x).padStart(2, '0');
  return `${p(h)}:${p(m)}:${p(s)}`;
}

function shortDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-PH', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Manila',
  });
}

function clockText(ts) {
  return new Date(ts).toLocaleString('en-PH', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Manila',
  });
}

function pctFmt(v) {
  const n = Number(v) || 0;
  return `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
}

function manilaHour() {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Manila',
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    return h + m / 60;
  } catch {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  }
}

function Ticker({ v, label }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setN(v);
      return undefined;
    }
    const id = requestAnimationFrame(() => setN(v));
    return () => cancelAnimationFrame(id);
  }, [v]);
  const str = peso(n).replace('₱', '');
  const dot = str.indexOf('.');
  const chars = str.split('');
  return (
    <span className="mx-tick" role="img" aria-label={label}>
      <i className="mx-tick-cur" aria-hidden="true">₱</i>
      {chars.map((ch, i) => {
        const s = chars.length - i;
        const cls = `mx-tick-c${dot >= 0 && i > dot ? ' sm' : ''}${ch === '.' ? ' sm pt' : ''}`;
        if (!/\d/.test(ch)) {
          return <span key={`s${s}`} className={`${cls} sym`} aria-hidden="true">{ch}</span>;
        }
        const d = Number(ch);
        const delay = 45 * Math.min(s, 8);
        return (
          <span key={`d${s}`} className={cls} aria-hidden="true">
            <span
              className="mx-reel"
              style={{ transform: `translateY(-${10 * d}%)`, transitionDelay: `${delay}ms`, animationDelay: `${delay}ms` }}
            >
              {'0123456789'.split('').map((x) => <span key={x}>{x}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function Cloud({ x, y, s, cls }) {
  return (
    <g className={cls}>
      <path
        transform={`translate(${x} ${y}) scale(${s})`}
        className="mh-cloud"
        d="M8 26c-5 0-8-3-8-7s3.4-7 8-7c1-6 6-10 12-10 5 0 9 3 11 7 1-.4 2-.6 3-.6 5 0 8.5 3.6 8.5 8.6S39 26 34 26z"
      />
    </g>
  );
}

const STARS = [[40, 30], [88, 18], [130, 46], [190, 22], [236, 40], [300, 16], [330, 52], [70, 70], [160, 74], [270, 84], [20, 96]];

function SkyScene({ phase, hour }) {
  const isDay = phase !== 'night';
  const n = isDay
    ? Math.min(1, Math.max(0, (hour - 6) / 12))
    : ((hour + 24 - 18) % 24) / 12;
  const i = 50 - 22 * Math.sin(Math.PI * Math.min(1, Math.max(0, n)));
  return (
    <>
      <svg className="mh-scene" viewBox="0 0 360 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="mh-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="mh-sky-a" />
            <stop offset="1" className="mh-sky-b" />
          </linearGradient>
        </defs>
        <rect width="360" height="200" fill="url(#mh-sky)" />
        {(phase === 'night' || phase === 'evening') ? (
          <g className="mh-stars">
            {STARS.map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={idx % 3 === 0 ? 1.4 : 0.9}
                className={idx % 4 === 1 ? 'mh-tw' : ''}
                style={{ animationDelay: `${0.7 * idx}s` }}
              />
            ))}
          </g>
        ) : null}
        <Cloud x={40} y={44} s={1.1} cls="mh-drift a" />
        <Cloud x={210} y={70} s={0.8} cls="mh-drift b" />
        <path className="mh-hill back" d="M0 150 C 60 120, 120 128, 180 142 S 300 120, 360 132 V200 H0z" />
        <path className="mh-hill mid" d="M0 168 C 70 146, 150 150, 210 164 S 320 150, 360 156 V200 H0z" />
        <path className="mh-hill front" d="M0 186 C 90 176, 170 178, 240 172 S 330 168, 360 174 V200 H0z" />
      </svg>
      <svg
        className="mh-orb"
        viewBox="0 0 72 72"
        style={{ left: `calc(${(64 + 22 * n).toFixed(1)}% - 36px)`, top: `${(i - 36).toFixed(1)}px` }}
        aria-hidden="true"
        focusable="false"
      >
        {isDay ? (
          <g className="mh-sun">
            <circle cx="36" cy="36" r="31" className="mh-halo" />
            <g className="mh-rays">
              {Array.from({ length: 12 }, (_, a) => {
                const ang = (a / 12) * Math.PI * 2;
                return (
                  <line
                    key={a}
                    x1={36 + 19 * Math.cos(ang)}
                    y1={36 + 19 * Math.sin(ang)}
                    x2={36 + 24 * Math.cos(ang)}
                    y2={36 + 24 * Math.sin(ang)}
                  />
                );
              })}
            </g>
            <circle cx="36" cy="36" r="13" className="mh-sun-disc" />
          </g>
        ) : (
          <g className="mh-moon">
            <mask id="mh-crescent">
              <rect width="72" height="72" fill="#fff" />
              <circle cx="42" cy="31" r="11" fill="#000" />
            </mask>
            <circle cx="36" cy="36" r="20" className="mh-halo moon" />
            <circle cx="36" cy="36" r="12" fill="#FFF4D6" mask="url(#mh-crescent)" />
            <circle cx="31" cy="40" r="1.6" fill="#EADFB8" />
          </g>
        )}
      </svg>
    </>
  );
}

function CrewHead({ kind, i }) {
  const meta = ROBOT_META[kind] || ROBOT_META.sprout;
  return (
    <span className="mx-head" style={{ '--mx-c1': meta.a, '--mx-c2': meta.b, animationDelay: `${0.35 * i}s` }} title={meta.name}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <line x1="12" y1="3.2" x2="12" y2="6.6" className="an" />
        <circle cx="12" cy="3" r="1.6" className="tip" />
        <rect x="4.5" y="6.5" width="15" height="12.5" rx="4.6" className="hd" />
        <rect x="6.8" y="9.2" width="10.4" height="6.6" rx="3" className="vz" />
        <circle cx="10" cy="12.5" r="1.25" className="ey" />
        <circle cx="14" cy="12.5" r="1.25" className="ey" />
      </svg>
    </span>
  );
}

function PayPill({ next, leftMs }) {
  const l = Math.min(1, Math.max(0.03, 1 - leftMs / DAY_MS));
  const C = 2 * Math.PI * 9;
  const label = next.wait ? 'First payout in' : 'Next payout in';
  return (
    <div className="mx-pay" role="timer" aria-label={`${label} ${countdown(leftMs)}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" className="trk" />
        <circle cx="12" cy="12" r="9" className="arc" strokeDasharray={C} strokeDashoffset={C * (1 - l)} transform="rotate(-90 12 12)" />
        <circle cx="12" cy="12" r="2.4" className="hub" />
      </svg>
      <span>{label} <b className="mono">{countdown(leftMs)}</b></span>
      <em>+{next.amount}</em>
    </div>
  );
}

function TeamCtaIcon() {
  return (
    <svg className="mh-cta-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 4h10v4a5 5 0 0 1-10 0z" />
      <path d="M7 6H4.5a2.5 2.5 0 0 0 2.7 4M17 6h2.5a2.5 2.5 0 0 1-2.7 4M12 13v4M8.5 20h7" />
    </svg>
  );
}

function CheckinCtaIcon() {
  return (
    <svg className="mh-cta-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4" />
    </svg>
  );
}

function CapsuleCtaIcon() {
  return (
    <svg className="mh-cta-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8" />
      <path d="M4 12h16" />
      <circle cx="12" cy="12" r="2.2" />
    </svg>
  );
}

function InviteCtaIcon() {
  return (
    <svg className="mh-cta-ic mx-plane" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 11.2 20 4l-4.6 16-4.3-5.6z" />
      <path d="M11.1 14.4 20 4" />
    </svg>
  );
}

function WakeCtaIcon() {
  return (
    <svg className="mh-cta-ic" viewBox="0 0 28 28" aria-hidden="true">
      <line x1="14" y1="3.5" x2="14" y2="7" />
      <circle cx="14" cy="3" r="1.8" className="f" />
      <rect x="5" y="7" width="18" height="14" rx="5" />
      <circle cx="10.5" cy="14" r="1.8" className="f" />
      <circle cx="17.5" cy="14" r="1.8" className="f" />
      <path d="M11 18q3 2 6 0" />
    </svg>
  );
}

function Hero({ name, greet, hour, kind, working, waiting, crew, earnedToday, next, empty, now, pending }) {
  const phase = hour >= 5 && hour < 11 ? 'morning' : hour >= 11 && hour < 17 ? 'day' : hour >= 17 && hour < 19.5 ? 'evening' : 'night';
  const m = working > 0 || waiting > 0;
  const j = working + waiting;
  const mood = m ? 'walk' : 'sleep';
  const v = crew.slice(0, 3);
  const extra = crew.length - v.length;
  const statusText = m ? `${j} bot${j > 1 ? 's' : ''} working` : 'Your fleet is waiting';

  let cta;
  if (pending.team_ready > 0) {
    cta = { kind: 'team', label: pending.team_ready === 1 ? 'Claim your reward' : `Claim ${pending.team_ready} rewards`, href: '/app/referral#team-goals', gold: true };
  } else if (pending.checkin) {
    cta = { kind: 'checkin', label: 'Check in · ₱2–₱10', href: '/app/checkin', gold: true };
  } else if (pending.spins > 0) {
    cta = { kind: 'capsule', label: `Pull a capsule · ${pending.spins === 1 ? 'spin' : `${pending.spins} spins`}`, href: '/app/capsules', gold: true };
  } else if (m) {
    cta = { kind: 'invite', label: 'Invite friends', href: '/app/referral', gold: false };
  } else {
    cta = { kind: 'wake', label: empty ? 'Activate your first bot' : 'Activate a bot', href: '/app/bots', gold: false };
  }
  const ctaClass = `mx-cta${cta.gold ? ' gold' : m ? '' : ' wake'}`;
  let icon;
  if (cta.kind === 'team') icon = <TeamCtaIcon />;
  else if (cta.kind === 'checkin') icon = <CheckinCtaIcon />;
  else if (cta.kind === 'capsule') icon = <CapsuleCtaIcon />;
  else if (cta.kind === 'invite') icon = <InviteCtaIcon />;
  else icon = <WakeCtaIcon />;

  const leftMs = next ? Math.max(0, next.due - now) : 0;

  return (
    <section className={`mh mx mh--${phase}${m ? ' is-working' : ' is-asleep'}`} aria-label="Today">
      <div className="mh-sky mx-sky">
        <SkyScene phase={phase} hour={hour} />
        <div className="mx-top">
          <div className="mx-hello">
            <small>{greet}</small>
            <h1>{name}</h1>
          </div>
          <Link className={`mx-status${m ? ' on' : ''}${v.length > 0 ? ' has-crew' : ''}`} href={m ? '/app/positions' : '/app/bots'}>
            {v.length > 0 ? (
              <span className="mx-crew" aria-hidden="true">
                {v.map((k, idx) => <CrewHead key={`${k}-${idx}`} kind={k} i={idx} />)}
                {extra > 0 ? <span className="mx-more">+{extra}</span> : null}
              </span>
            ) : (
              <i className="mx-dot" aria-hidden="true" />
            )}
            <span className="mx-status-t">
              {m ? <i className="mx-live" aria-hidden="true" /> : null}
              {statusText}
            </span>
            <em aria-hidden="true">›</em>
          </Link>
        </div>
        <div className="mh-bot mx-bot">
          {m ? (
            <span className="mx-coins" aria-hidden="true"><i>₱</i><i>₱</i><i>₱</i></span>
          ) : (
            <span className="mx-zzz" aria-hidden="true">Zzz</span>
          )}
          <Robot kind={kind} size={124} mood={mood} talk hover />
        </div>
      </div>
      <div className="mx-ground">
        <div className="mx-earn">
          <span className="mx-glow" aria-hidden="true" />
          <Ticker v={earnedToday} label={`${peso(earnedToday)} earned today`} />
          <small className="mx-cap">
            {m ? <i className="mx-live" aria-hidden="true" /> : null}
            Earned today
          </small>
        </div>
        {next ? <PayPill next={next} leftMs={leftMs} /> : null}
        <Link className={ctaClass} href={cta.href}>
          <span>{cta.label}</span>
          {icon}
        </Link>
      </div>
    </section>
  );
}

function RewardCard({ reward, positions, router }) {
  const threshold = Math.max(1, Number(reward?.threshold || 0));
  const balance = Number(reward?.balance ?? 0);
  const name = reward?.name || 'Sprout';
  const again = positions.length > 0;
  const can = balance >= threshold;
  const h = Math.max(0, Math.min(100, can ? 100 : (balance / threshold) * 100));
  const [u, setU] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setU(h));
    return () => cancelAnimationFrame(id);
  }, [h]);

  const title = can ? `Your wallet can hire ${name} now` : `${peso(threshold - balance)} more to hire ${name}`;
  const sub = can
    ? `${name} starts from ${peso(threshold, { decimals: 0 })} · hire straight from your wallet`
    : `You have ${peso(balance)} · top up and your ${again ? 'next' : 'first'} robot starts work`;
  const action = can
    ? { label: 'Hire with wallet', onClick: () => router.push('/app/bots') }
    : { label: 'Top up', onClick: () => router.push('/app/topup') };

  return (
    <section className="h2-card h2-reward hire" aria-label="Next reward">
      <div className="h2-reward-h">
        <div>
          <span className="h2-eye">{again ? 'Your next robot' : 'Your first robot'}</span>
          <h2>{title}</h2>
          <p>{sub}</p>
        </div>
        <button type="button" className="h2-pill" onClick={action.onClick}>{action.label}</button>
      </div>
      <div className="h2-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(h)} aria-label={title}>
        <span className="h2-track-fill" style={{ width: `${u}%` }} />
        {[25, 50, 75].map((t) => (
          <span key={t} className={`h2-track-tick${h >= t ? ' hit' : ''}`} style={{ left: `${t}%` }} />
        ))}
        <span className="h2-track-rider" style={{ left: `${u}%` }} aria-hidden="true">
          <svg viewBox="0 0 26 26">
            <rect x="4" y="7" width="18" height="14" rx="5" className="b" />
            <circle cx="10" cy="14" r="1.8" className="e" />
            <circle cx="16" cy="14" r="1.8" className="e" />
            <line x1="13" y1="7" x2="13" y2="3.5" />
            <circle cx="13" cy="3" r="1.6" className="e" />
          </svg>
        </span>
        <span className={`h2-track-goal${h >= 100 ? ' won' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 28 28">
            <rect x="5" y="12" width="18" height="12" rx="2.5" className="g1" />
            <rect x="3.5" y="8.5" width="21" height="5" rx="2" className="g2" />
            <rect x="12.5" y="8.5" width="3" height="15.5" className="g3" />
            <path d="M14 8.5c-2-4-6.5-4.5-6.5-2S11 8.5 14 8.5zM14 8.5c2-4 6.5-4.5 6.5-2S17 8.5 14 8.5z" className="g3" />
          </svg>
        </span>
      </div>
      <div className="h2-track-l">
        <span>{peso(balance)}</span>
        <span>{peso(threshold, { decimals: 0 })} · {name}</span>
      </div>
    </section>
  );
}

function PayoutSchedule({ items, now }) {
  if (!items.length) return null;
  return (
    <section className="ps" aria-label="Payout schedule">
      <div className="ps-h">
        <div>
          <h2>Payout schedule</h2>
          <p>{items.length} robot{items.length > 1 ? 's' : ''} on shift</p>
        </div>
        <Link href="/app/activity">View all ›</Link>
      </div>
      <div className="ps-list">
        {items.slice(0, 4).map((it, idx) => {
          const meta = ROBOT_META[it.kind] || ROBOT_META.sprout;
          return (
            <Link
              key={it.id}
              href={`/app/positions/${it.id}`}
              className="ps-row work"
              style={{ '--ps-a': meta.a, '--ps-b': meta.b }}
            >
              {idx === 0 ? <span className="ps-tag">Next payout</span> : null}
              <span className="ps-av"><Robot kind={it.kind} size={52} talk={false} mood="walk" /></span>
              <span className="ps-mid">
                <b>{meta.name} <em>L{meta.level}</em></b>
                <span className="ps-bar">
                  <i style={{ width: `${Math.round((it.day / Math.max(1, it.days)) * 100)}%` }} />
                </span>
                <small>Day {Math.min(it.day + 1, it.days)} of {it.days}</small>
              </span>
              <span className="ps-r">
                <b>+{it.amount_label}</b>
                <span className="ps-t mono">⏱ {countdown(Math.max(0, (it.due ?? now) - now))}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function MissionArt({ k }) {
  switch (k) {
    case 'hire':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <line x1="20" y1="8" x2="20" y2="12" className="s" />
          <circle cx="20" cy="7" r="2.4" className="a" />
          <rect x="9" y="12" width="22" height="18" rx="6.5" className="w" />
          <rect x="12.5" y="16" width="15" height="9" rx="4" className="d" />
          <circle cx="17" cy="20.5" r="1.7" className="a" />
          <circle cx="23" cy="20.5" r="1.7" className="a" />
          <rect x="14" y="31" width="12" height="5" rx="2.5" className="w o" />
          <circle cx="32" cy="31" r="7" className="g" />
          <path d="M32 27.6v6.8M28.6 31h6.8" className="sw" />
        </svg>
      );
    case 'cash':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <rect x="11" y="6" width="18" height="32" rx="4.5" className="w" />
          <rect x="14" y="10" width="12" height="20" rx="2" className="d" />
          <circle cx="20" cy="34" r="1.4" className="s2" />
          <path d="M20 14v9M16.6 19.8 20 23.2l3.4-3.4" className="sa" />
          <circle cx="32" cy="29" r="7.5" className="g" />
          <text x="32" y="32.4" textAnchor="middle" className="t">₱</text>
        </svg>
      );
    case 'invite':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <path d="M6 21 37 8 29 36l-8-9z" className="w" />
          <path d="M21 27 37 8 15 23z" className="d" />
          <path d="M21 27v8l4-5" className="w o" />
          <path d="M5 33q5-1 8-5" className="dash" />
          <path d="M9 38q6-2 9-6" className="dash" />
        </svg>
      );
    case 'activity':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <rect x="9" y="8" width="26" height="30" rx="5" className="w" />
          <rect x="16" y="5" width="12" height="6" rx="3" className="d" />
          <path d="M13.5 30l5-6 4 3 7-9" className="sa" />
          <circle cx="29.5" cy="18" r="2.2" className="a" />
          <line x1="14" y1="34" x2="30" y2="34" className="s2" />
        </svg>
      );
    case 'checkin':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <rect x="8" y="10" width="28" height="26" rx="5" className="w" />
          <rect x="8" y="10" width="28" height="8" rx="4" className="d" />
          <line x1="15" y1="7" x2="15" y2="13" className="s" />
          <line x1="29" y1="7" x2="29" y2="13" className="s" />
          <path d="M16 26.5l4 4 8-8" className="sa" />
        </svg>
      );
    case 'capsule':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <rect x="9" y="7" width="26" height="22" rx="9" className="w" />
          <circle cx="17" cy="18" r="3.4" fill="#FF6B8B" />
          <circle cx="25" cy="14.5" r="3.2" fill="#3BB6FF" />
          <circle cx="27" cy="22" r="3.2" fill="#FFC23A" />
          <rect x="12" y="29" width="20" height="8" rx="3" className="d" />
          <circle cx="22" cy="33" r="2.2" fill="#fff" />
        </svg>
      );
    case 'gift':
      return (
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <rect x="6" y="13" width="32" height="20" rx="4" fill="#FF6B8B" />
          <rect x="6" y="13" width="9" height="20" fill="#FF8FA6" opacity=".7" />
          <circle cx="6" cy="23" r="3" fill="var(--h2-soft, #EEF0FF)" />
          <circle cx="38" cy="23" r="3" fill="var(--h2-soft, #EEF0FF)" />
          <path d="M22 18l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#fff" />
        </svg>
      );
    default:
      return null;
  }
}

function Missions({ checkin, teamCount }) {
  const claimed = !!checkin?.claimed;
  const items = [
    { key: 'checkin', ill: 'checkin', title: 'Daily check-in', hot: !claimed, done: claimed, pill: 'Claim', href: '/app/checkin', sub: '₱2.00 - ₱10.00' },
    { key: 'capsules', ill: 'capsule', title: 'Lucky capsules', pill: 'Go', href: '/app/capsules', sub: 'How to earn spins' },
    { key: 'gift', ill: 'gift', title: 'Gift code', pill: 'Go', href: '/app/giftcode', sub: 'Exchange a code for a reward' },
    { key: 'invite', ill: 'invite', title: 'Invite', pill: 'Go', href: '/app/referral', sub: teamCount > 0 ? `${teamCount} friend${teamCount === 1 ? '' : 's'} on your team` : 'Open' },
  ];
  const ready = claimed ? 0 : 1;
  return (
    <section className="h2-card h2-missions" aria-label="Today's missions">
      <div className="h2-sec-h">
        <div><h2>Today&apos;s missions</h2></div>
        {ready > 0 ? (
          <span className="h2-ready"><i aria-hidden="true" />{ready} reward{ready === 1 ? '' : 's'} ready</span>
        ) : null}
      </div>
      <ul className="h2-mlist">
        {items.map((it, i) => {
          const cls = `h2-mrow${it.hot ? ' is-hot' : ''}${it.done ? ' is-done' : ''}${it.soon ? ' is-soon' : ''}`;
          const inner = (
            <>
              <span className={`h2-ill i-${it.ill}`}>
                <MissionArt k={it.ill} />
                {it.done ? (
                  <span className="h2-ill-ok" aria-hidden="true">
                    <svg viewBox="0 0 12 12"><path d="M2.5 6.2 5 8.6l4.5-5" /></svg>
                  </span>
                ) : null}
              </span>
              <span className="h2-mid">
                <b>{it.title}</b>
                <small>{it.sub}</small>
              </span>
              <span className={`h2-pill${it.done ? ' done' : ''}${it.soon ? ' soon' : ''}`}>{it.done ? 'Done' : it.pill}</span>
            </>
          );
          return (
            <li key={it.key} style={{ animationDelay: `${80 + 60 * i}ms` }}>
              {it.soon ? (
                <div className={cls} aria-disabled="true">{inner}</div>
              ) : it.href ? (
                <Link className={cls} href={it.href}>{inner}</Link>
              ) : (
                <button type="button" className={cls} onClick={it.onClick}>{inner}</button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function WeekCard({ weekly }) {
  const days = (weekly || []).map((d, i, arr) => ({
    key: d.day,
    label: d.label,
    v: Number(d.total) || 0,
    today: i === arr.length - 1,
    parts: d.parts,
  }));
  if (!days.length) return null;
  const stacked = days.some((d) => d.parts != null);
  const max = Math.max(...days.map((d) => d.v), 1e-9);
  const total = days.reduce((s, d) => s + d.v, 0);
  return (
    <section className={`wk${stacked ? ' wk-stacked' : ''}`} aria-label="This week">
      <div className="wk-top">
        <div>
          <small>This week</small>
          <b>{peso(total)}</b>
          <span>Daily average {peso(total / 7)}</span>
        </div>
        <span className="wk-spark" aria-hidden="true">✦</span>
      </div>
      <div className="wk-bars">
        {days.map((d) => (
          <div key={d.key} className={`wk-col${d.today ? ' today' : ''}`}>
            {stacked && d.parts ? (
              <span className="wk-bar wk-stk" style={{ height: d.v > 0 ? `${Math.max(10, (d.v / max) * 100)}%` : '6%' }}>
                {['bots', 'team', 'perks'].map((part) => (
                  Number(d.parts[part]) > 0 ? (
                    <i key={part} className={`s-${part}`} style={{ flexGrow: Number(d.parts[part]) }} />
                  ) : null
                ))}
              </span>
            ) : (
              <span className="wk-bar">
                <i style={{ height: d.v > 0 ? `${Math.max(10, (d.v / max) * 100)}%` : '6%' }} />
              </span>
            )}
            <small>{d.label}</small>
          </div>
        ))}
      </div>
      {stacked ? (
        <ul className="wk-legend" aria-label="Colours">
          <li><i className="s-bots" />Robots</li>
          <li><i className="s-team" />Team</li>
          <li><i className="s-perks" />Perks</li>
        </ul>
      ) : null}
    </section>
  );
}

function NextRewards({ goals }) {
  if (!goals) return null;
  const h = Number(goals.activations ?? 0);
  const u = goals.tiers || [];
  const p = u.find((e) => !e.claimed && h >= Number(e.target));
  const j = p || u.find((e) => !e.claimed) || null;
  const f = !!goals && u.length > 0 && !j;
  const v = j ? Math.max(0, Math.min(100, (h / Math.max(1, Number(j.target))) * 100)) : 100 * (f ? 1 : 0);
  const title = f ? 'All milestones claimed' : p ? 'Milestone reached' : 'Team milestone';
  const sub = f
    ? 'Your team hit every tier'
    : p
      ? `Tier ${p.tier} · ${goals.can_claim ? 'claim it on the Team page' : 'reached'}`
      : j
        ? `Tier ${j.tier} · ${peso(h, { decimals: 0 })} of ${peso(j.target, { decimals: 0 })} team activations`
        : '';
  const amt = j ? peso(j.reward, { decimals: 0 }) : f ? '✓' : '₱—';
  return (
    <Link
      className={`h2-card h2-nr${p ? ' is-ready' : ''}`}
      href="/app/referral#team-goals"
      aria-label={`Next rewards: ${title}${j ? `, ${peso(j.reward, { decimals: 0 })}` : ''}`}
    >
      <span className="h2-nr-eye">Next rewards</span>
      <span className="h2-nr-row">
        <span className="h2-nr-ic" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M7 4h10v4a5 5 0 0 1-10 0z" className="cup" />
            <path d="M7 6H4.5a2.5 2.5 0 0 0 2.7 4M17 6h2.5a2.5 2.5 0 0 1-2.7 4" className="ln" />
            <path d="M12 13v4M8.5 20h7" className="ln" />
          </svg>
        </span>
        <span className="h2-nr-mid">
          <b>{title}</b>
          <small>{sub}</small>
        </span>
        <b className="h2-nr-amt">{amt}</b>
      </span>
      <span className="h2-nr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(v)} aria-label="Team milestone progress">
        <span className="h2-nr-trk"><i style={{ width: `${v}%` }} /></span>
        <em>{Math.floor(v)}%</em>
      </span>
    </Link>
  );
}

const MIX = [
  { id: 'bots', t: 'Robots', href: '/app/activity?cat=output&series=bots' },
  { id: 'team', t: 'Team', href: '/app/activity?cat=commission&series=team' },
  { id: 'perks', t: 'Perks', href: '/app/activity?series=perks' },
];

function MixRing({ mix }) {
  const s = MIX.map((e) => Math.max(0, Number(mix?.[e.id] ?? 0)));
  const n = Math.round(100 * s.reduce((a, b) => a + b, 0)) / 100;
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!mix) return undefined;
    let raf2;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setOn(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [!!mix]);
  const C = 2 * Math.PI * 46;
  const d = s.filter((v) => v > 0).length;
  const o = 14 * (d > 1 ? 1 : 0);
  let acc = 0;
  const segs = s.map((value, i) => {
    const raw = n > 0 ? (value / n) * C : 0;
    const len = value > 0 ? Math.max(d > 1 ? 4 : 0.01, raw - o) : 0;
    const seg = { i, off: -(acc + o / 2), len };
    acc += raw;
    return seg;
  });
  return (
    <section className={`h2-card h2-mix${mix ? '' : ' is-load'}`} aria-label="Today's mix" aria-busy={!mix}>
      <span className="h2-eye">Today&apos;s mix</span>
      <div className={`h2-ring${mix && n === 0 ? ' empty' : ''}`}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="46" className="r-track" strokeWidth="11" />
          {n > 0 && segs.map((seg) => seg.len > 0 ? (
            <circle
              key={seg.i}
              cx="60"
              cy="60"
              r="46"
              className={`r-seg s-${MIX[seg.i].id}`}
              strokeWidth="11"
              transform="rotate(-90 60 60)"
              strokeDasharray={`${on ? seg.len : 0} ${C}`}
              strokeDashoffset={seg.off}
              style={{ opacity: on ? 1 : 0, transitionDelay: `${120 * seg.i}ms` }}
            />
          ) : null)}
        </svg>
        <div className="h2-ring-in">
          {mix ? (
            n > 0 ? (
              <>
                <b>{peso(n)}</b>
                <small>earned today</small>
              </>
            ) : (
              <>
                <b className="zero">₱0.00</b>
                <small>Nothing yet today</small>
              </>
            )
          ) : (
            <>
              <b className="sk">₱0.00</b>
              <small>&nbsp;</small>
            </>
          )}
        </div>
      </div>
      <ul className="h2-legend">
        {MIX.map((e, i) => (
          <li key={e.id}>
            <Link href={e.href} aria-label={`${e.t} today: ${peso(s[i])}`}>
              <i className={`s-${e.id}`} />
              <span>{e.t}</span>
              <b>{peso(s[i])}</b>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const AV_KINDS = ['sprout', 'radar', 'zippy', 'forge', 'volt', 'nova', 'titan', 'admiral'];
const AV_STYLES = [
  { style: 'color', mood: 'happy' },
  { style: 'pastel', mood: 'wink' },
  { style: 'night', mood: 'star' },
];
const AV_COMBOS = AV_STYLES.flatMap((st) => AV_KINDS.map((kind) => ({ kind, style: st.style, mood: st.mood })));

function hashFace(input) {
  const str = String(input || '?');
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x1000193) >>> 0;
  return AV_COMBOS[h % AV_COMBOS.length];
}

function HashFace({ name }) {
  const a = hashFace(name);
  const meta = ROBOT_META[a.kind] || ROBOT_META.sprout;
  return (
    <span
      className={`avt avt-rb avt-${a.style} h2-face`}
      style={{ width: 26, height: 26, '--av-a': meta.a, '--av-b': meta.b }}
      role="img"
      aria-label={meta.name}
    >
      <span className="avt-rb-in">
        <Robot kind={a.kind} mood={a.mood} talk={false} size={33} />
      </span>
    </span>
  );
}

function TeamCard({ teamStats, settings }) {
  const joinedToday = Number(teamStats?.joined_today || 0);
  const direct = Number(teamStats?.direct || 0);
  const team = Number(teamStats?.team || 0);
  const faces = teamStats?.faces || [];
  const pcts = teamStats?.pcts || [settings?.referral_pct_l1, settings?.referral_pct_l2, settings?.referral_pct_l3];
  return (
    <Link
      className={`h2-card h2-team${joinedToday > 0 ? ' has-new' : ''}`}
      href="/app/referral"
      aria-label="Your team"
    >
      <span className="h2-team-top">
        <span className="h2-eye">Team today</span>
        <span className="h2-faces" aria-hidden="true">
          {faces.length > 0 ? faces.map((f, i) => <HashFace key={`${f}-${i}`} name={f} />) : [0, 1, 2].map((i) => (
            <span key={i} className="h2-face ghost">
              <svg viewBox="0 0 26 26" width="26" height="26" aria-hidden="true">
                <circle cx="13" cy="10.2" r="4.3" fill="currentColor" />
                <path d="M4.6 23.2c.5-4.6 3.9-7.1 8.4-7.1s7.9 2.5 8.4 7.1c-2.2 1.7-5 2.6-8.4 2.6s-6.2-.9-8.4-2.6z" fill="currentColor" />
              </svg>
            </span>
          ))}
        </span>
      </span>
      <b className="h2-team-n">{joinedToday > 0 ? `+${joinedToday}` : '0'}</b>
      <span className="h2-team-j">{joinedToday > 0 ? 'joined today' : 'No new joins yet'}</span>
      <span className="h2-team-f">
        <span className="h2-team-m">
          {`${direct} member${direct === 1 ? '' : 's'}`}
          {team > direct ? <small>{` · ${team} in team`}</small> : null}
        </span>
        <span className="h2-team-l"><em>{`L1 · ${pctFmt(pcts[0])}`}</em></span>
        <span className="h2-team-l2">{`L2 ${pctFmt(pcts[1])} · L3 ${pctFmt(pcts[2])}`}</span>
      </span>
      <span className="h2-team-go" aria-hidden="true">›</span>
    </Link>
  );
}

const TX_MAP = {
  welcome_bonus: { t: 'Sign-up bonus', tint: 'gold' },
  checkin: { t: 'Daily check-in', tint: 'gold' },
  gift_code: { t: 'Gift code', tint: 'gold' },
  capsule: { t: 'Lucky capsule', tint: 'gold' },
  team_goal: { t: 'Team goal', tint: 'gold' },
  deposit: { t: 'Cash in', tint: 'in' },
  purchase: { icon: 'reinvest', t: 'Robot hired from wallet', tint: 're' },
  earning: { t: 'Daily earnings', tint: 'earn' },
  adjust: { icon: 'loss', t: 'Adjustment', tint: 'out' },
  capital_return: { t: 'Capital back to wallet', tint: 're' },
  withdrawal: { icon: 'withdraw', t: 'Withdrawal', tint: 'out' },
  withdrawal_return: { icon: 'withdraw_refund', t: 'Withdrawal returned', tint: 're' },
  referral_commission: { t: 'Referral commission', tint: 'earn' },
};

function hireLabel(tx) {
  const amt = Math.abs(Number(tx.amount));
  const kind = Object.keys(PLAN_FROM).find((k) => PLAN_FROM[k] === amt);
  if (kind) return `Hired · ${ROBOT_META[kind].name} (L${ROBOT_META[kind].level})`;
  if (tx.note && /^Hired\b/.test(String(tx.note))) return String(tx.note);
  return 'Robot hired from wallet';
}

function ActivityIcon({ kind }) {
  const p = { viewBox: '0 0 24 24', 'aria-hidden': true };
  switch (kind) {
    case 'checkin':
      return <svg {...p}><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M8.5 13l2.5 2.5 4.5-5" /></svg>;
    case 'gift_code':
      return <svg {...p}><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z" /><path d="M14 6v12" strokeDasharray="2 2" /></svg>;
    case 'capsule':
      return <svg {...p}><circle cx="12" cy="12" r="8" /><path d="M4 12h16" /><circle cx="12" cy="12" r="2" /></svg>;
    case 'team_goal':
      return <svg {...p}><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4.5a2.5 2.5 0 0 0 2.7 4M17 6h2.5a2.5 2.5 0 0 1-2.7 4M12 13v4M8.5 20h7" /></svg>;
    case 'welcome_bonus':
      return <svg {...p}><rect x="4" y="10" width="16" height="10" rx="2" /><rect x="3" y="7" width="18" height="4" rx="1.5" /><path d="M12 7v13M12 7c-1.6-3.2-5.2-3.6-5.2-1.6S9.6 7 12 7zM12 7c1.6-3.2 5.2-3.6 5.2-1.6S14.4 7 12 7z" /></svg>;
    case 'deposit':
      return <svg {...p}><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>;
    case 'reinvest':
      return <svg {...p}><rect x="6" y="7" width="12" height="10" rx="3.5" /><path d="M12 7V4.5" /><circle cx="10" cy="12" r=".9" /><circle cx="14" cy="12" r=".9" /><path d="M9 20h6" /></svg>;
    case 'earning':
      return <svg {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 17v4M17 19h4" /></svg>;
    case 'referral_commission':
      return <svg {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.5a5.5 5.5 0 0 1 2.5 5.5" /></svg>;
    case 'withdraw':
      return <svg {...p}><path d="M12 20V9M7 13l5-5 5 5M5 4h14" /></svg>;
    case 'capital_return':
      return <svg {...p}><path d="M20 12H8M12 7l-5 5 5 5M20 5v14" /></svg>;
    case 'withdraw_refund':
      return <svg {...p}><path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></svg>;
    default:
      return <svg {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /></svg>;
  }
}

function Activity({ rows }) {
  return (
    <section className="h2-card h2-act" aria-label="Recent activity">
      <div className="h2-sec-h">
        <div>
          <h2>Recent activity</h2>
          <p>{rows.length ? 'Your latest wallet moves' : 'Nothing here yet'}</p>
        </div>
        <Link className="h2-link" href="/app/activity">See all <span aria-hidden="true">›</span></Link>
      </div>
      {rows.length === 0 ? (
        <div className="h2-act-empty">
          <svg viewBox="0 0 64 48" aria-hidden="true">
            <rect x="8" y="8" width="48" height="34" rx="7" className="w" />
            <path d="M16 20h20M16 28h12" className="s" />
            <circle cx="46" cy="24" r="5" className="a" />
          </svg>
          <p>Your cash-ins, payouts and invites will show up here.</p>
        </div>
      ) : (
        <ul className="h2-alist">
          {rows.map((tx) => {
            const mapped = TX_MAP[tx.kind] || {
              t: (String(tx.kind).charAt(0).toUpperCase() + String(tx.kind).slice(1)).replace(/_/g, ' '),
              tint: 're',
            };
            const iconKind = mapped.icon || tx.kind;
            const l = Number(tx.amount);
            const isDeposit = tx.kind === 'deposit';
            const label = iconKind === 'reinvest' ? hireLabel(tx) : mapped.t;
            const amtText = isDeposit ? peso(l) : signedPeso(l);
            const amtCls = `h2-aamt mono ${isDeposit ? '' : l < 0 ? 'down' : 'up'}`;
            return (
              <li key={tx.id} className={`h2-arow t-${mapped.tint}`}>
                <span className="h2-aic"><ActivityIcon kind={iconKind} /></span>
                <span className="h2-amid">
                  <b>{label}</b>
                  <small>{shortDate(tx.created_at)}{tx.kind === 'welcome_bonus' ? ' · in your wallet' : ''}</small>
                </span>
                <b className={amtCls}>{amtText}</b>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function HomeMobile({ data, tour, dismissTour, announceHidden, dismissAnnounce }) {
  const router = useRouter();
  const now = useNow(1000);
  const {
    user, settings, stats, positions = [], active_positions = [], next_payouts = [],
    weekly = [], transactions = [], checkin, capsule, goals, reward, team_stats, today_mix,
  } = data;

  const firstName = (user.full_name || user.username || '').split(' ')[0] || 'there';
  const hour = manilaHour();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const activeList = active_positions.length
    ? active_positions
    : positions.filter((p) => !p.is_complete && !p.closed_at);
  const waitUntil = (p) => new Date(p.active_at).getTime() + (1 + Number(p.extra_wait_days || 0)) * DAY_MS;
  const waiting = activeList.filter((p) => now < waitUntil(p)).length;
  const working = activeList.filter((p) => now >= waitUntil(p) && Number(p.earning_day || 0) < Number(p.plan_days || 200)).length;
  const crew = activeList
    .filter((p) => Number(p.earning_day || 0) < Number(p.plan_days || 200))
    .map((p) => p.kind);
  const nonClosed = positions.filter((p) => !p.closed_at);
  const heroKind = nonClosed
    .slice()
    .sort((a, b) => (ROBOT_META[b.kind]?.level || 0) - (ROBOT_META[a.kind]?.level || 0))[0]?.kind || 'sprout';

  const earnedToday = Number(today_mix?.total || 0);
  const firstNext = next_payouts[0] || null;
  const next = firstNext
    ? {
      due: firstNext.due,
      amount: firstNext.amount_label,
      kind: firstNext.kind,
      wait: firstNext.state === 'wait',
      leftMs: Math.max(0, firstNext.due - now),
    }
    : null;

  const teamCount = team_stats?.total ?? stats.team_count ?? 0;
  const pending = {
    team_ready: Number(goals?.ready_count || 0),
    team_reward: Number(goals?.ready_reward || 0),
    checkin: !checkin?.claimed,
    spins: Number(capsule?.spins || 0),
  };

  return (
    <div className="dash h2">
      {tour ? (
        <div className="fixed top-0 right-0 bottom-0 left-[var(--ap-side-w)] z-[90] grid place-items-center p-6 bg-[rgba(20,13,9,.52)] backdrop-blur-[7px] [animation:ap-fade-in_.28s_ease_both] overflow-y-auto max-[1080px]:left-0 max-[560px]:p-[14px] max-[560px]:items-end" role="dialog" aria-modal="true" aria-label="Welcome tour">
          <div className="relative w-[min(480px,100%)] rounded-[30px] px-6 pt-[26px] pb-[22px] bg-[var(--surface,#fff)] border border-white/16 shadow-[0_44px_110px_-34px_rgba(23,15,11,.7)] text-center [animation:ap-tour-in_.48s_cubic-bezier(.16,1.15,.3,1)_both] overflow-hidden max-[1080px]:px-[18px] max-[1080px]:pt-[22px] max-[1080px]:pb-[18px] max-[560px]:rounded-[26px] before:content-[''] before:absolute before:top-[-120px] before:left-1/2 before:w-[320px] before:h-[240px] before:-ml-[160px] before:bg-[radial-gradient(closest-side,rgba(207,143,111,.22),transparent)] before:pointer-events-none">
            <button type="button" className="absolute top-[14px] right-[14px] z-[2] w-[34px] h-[34px] rounded-full border-0 bg-[color-mix(in_srgb,var(--ap-ink)_6%,transparent)] text-[color:var(--ap-ink)] grid place-items-center cursor-pointer [transition:transform_.2s_ease,background_.2s_ease] hover:rotate-90 hover:bg-[color-mix(in_srgb,var(--ap-ink)_12%,transparent)]" aria-label="Close welcome tour" onClick={dismissTour}><Icon name="close" size={17} /></button>
            <div className="relative w-[132px] h-[124px] mx-auto mb-2 grid place-items-center" aria-hidden="true">
              <span className="absolute -inset-2 rounded-full bg-[repeating-conic-gradient(from_0deg,rgba(207,143,111,.2)_0deg_10deg,transparent_10deg_24deg)] [mask-image:radial-gradient(closest-side,transparent_40%,#000_72%)] [-webkit-mask-image:radial-gradient(closest-side,transparent_40%,#000_72%)] [animation:ap-rays_14s_linear_infinite]" />
              <span className="relative w-[88px] h-[88px] rounded-[28px] grid place-items-center bg-[linear-gradient(145deg,#FAF6F3,#F7F0EA)] shadow-[0_18px_36px_-16px_rgba(214,114,78,.55)] [animation:ap-float_3.2s_ease-in-out_infinite] dark:bg-[linear-gradient(145deg,#5D3D2A,#452D1F)]"><img src="/brand/mascot/wave.png" alt="" className="w-[66px] h-[66px] rounded-[20px]" /></span>
            </div>
            <span className="inline-flex items-center gap-[6px] px-[11px] py-[5px] rounded-full bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] text-[10.5px] font-[750] tracking-[.08em] uppercase"><Icon name="spark" size={12} /> Welcome to EmotradeX</span>
            <h2 className="mt-[10px] mr-0 mb-[6px] ml-0 text-[clamp(23px,3vw,28px)] font-[780] tracking-[-.035em] leading-[1.12]">Kamusta, {firstName}! Meet your money robots.</h2>
            <p className="mx-auto mt-0 mb-4 text-[13px] text-muted leading-[1.55] max-w-[360px]">Your account is ready. Here’s how EmotradeX works — and how to unlock your {peso(settings.welcome_bonus, { decimals: 0 })} welcome bonus on your first robot.</p>
            <div className="grid gap-2 text-left mb-[18px] max-[1080px]:gap-[6px]">
              <div className="flex items-center gap-[10px] px-[11px] py-[9px] rounded-[14px] bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_6%,transparent)] text-[12.5px] leading-[1.35] [animation:ap-card-in_.45s_.12s_cubic-bezier(.16,1,.3,1)_both]">
                <span className="w-8 h-8 rounded-[10px] grid place-items-center flex-none text-white bg-[var(--ap-grad)]"><Icon name="bot" size={17} /></span>
                <span><b className="block font-bold text-[12.5px]">Hire a robot, earn daily</b><small className="block text-muted text-[11px] mt-px">Every robot pays fixed daily output for its full run — the activation price is not returned.</small></span>
              </div>
              <div className="flex items-center gap-[10px] px-[11px] py-[9px] rounded-[14px] bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_6%,transparent)] text-[12.5px] leading-[1.35] [animation:ap-card-in_.45s_.2s_cubic-bezier(.16,1,.3,1)_both]">
                <span className="w-8 h-8 rounded-[10px] grid place-items-center flex-none bg-[linear-gradient(135deg,#F2CE8E,#C9820A)] text-[#402600]"><Icon name="gift" size={17} /></span>
                <span><b className="block font-bold text-[12.5px]">Free daily perks</b><small className="block text-muted text-[11px] mt-px">Check in every day and spin your lucky capsule for instant wallet credit.</small></span>
              </div>
              <div className="flex items-center gap-[10px] px-[11px] py-[9px] rounded-[14px] bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_6%,transparent)] text-[12.5px] leading-[1.35] [animation:ap-card-in_.45s_.28s_cubic-bezier(.16,1,.3,1)_both]">
                <span className="w-8 h-8 rounded-[10px] grid place-items-center flex-none bg-[linear-gradient(135deg,#5CC08C,#3AA76D)] text-white"><Icon name="team" size={17} /></span>
                <span><b className="block font-bold text-[12.5px]">Invite friends &amp; earn</b><small className="block text-muted text-[11px] mt-px">Get up to {settings.referral_pct_l1}% commission across 3 levels plus team goal rewards.</small></span>
              </div>
            </div>
            <button type="button" className="relative overflow-hidden w-full h-[50px] border-0 rounded-full bg-[linear-gradient(135deg,#F6D8A8,#E6A23C_55%,#C9820A)] text-[#3B2500] font-[760] text-[14.5px] cursor-pointer inline-flex items-center justify-center gap-2 shadow-[0_16px_30px_-16px_rgba(233,165,22,.9),inset_0_1px_0_rgba(255,255,255,.55)] [transition:transform_.16s_ease,box-shadow_.16s_ease] hover:-translate-y-[2px] hover:shadow-[0_20px_36px_-16px_rgba(233,165,22,.95),inset_0_1px_0_rgba(255,255,255,.6)]" onClick={dismissTour}>Explore my dashboard <Icon name="arrowRight" size={16} /></button>
            <span className="block mt-[10px] text-[11px] text-muted">You can reopen this tour anytime from Account.</span>
          </div>
        </div>
      ) : null}

      {settings.announcement?.enabled && settings.announcement?.text && !announceHidden ? (
        <div className="flex items-center gap-[9px] px-[14px] py-[10px] rounded-[14px] bg-[color-mix(in_srgb,var(--ap-gold)_10%,var(--surface,#fff))] border border-[color-mix(in_srgb,var(--ap-gold)_24%,transparent)] text-[12.5px] font-[550] text-[color:color-mix(in_srgb,var(--ap-gold)_55%,var(--ap-ink))]" style={{ margin: '10px 14px 0' }}>
          <Icon name="megaphone" size={16} />
          <span className="flex-1 min-w-0">{settings.announcement.text}</span>
          <button type="button" className="border-0 bg-transparent text-inherit cursor-pointer opacity-[.65] p-[2px] grid place-items-center" aria-label="Dismiss announcement" onClick={dismissAnnounce}><Icon name="close" size={15} /></button>
        </div>
      ) : null}

      <header className="d-top">
        <Link className="brand botbrand" aria-label="EmotradeX" href="/app">
          <img className="exmark botmark" width="36" height="36" alt="" aria-hidden="true" draggable="false" src="/brand/emotradex-mark-256.webp?v=3" />
          <span className="exword" aria-hidden="true" style={{ height: 19, width: 107 }}>
            <img className="exw-l" width="107" height="19" alt="" draggable="false" src="/brand/emotradex-word.webp?v=3" />
            <img className="exw-d" width="107" height="19" alt="" draggable="false" src="/brand/emotradex-word-dark.webp?v=3" />
          </span>
        </Link>
        <div className="d-top-r">
          <span className="clock">{clockText(now)}</span>
          <span className="d-bell">
            <button type="button" className="nb-btn" aria-label="Notifications" onClick={() => router.push('/app/notifications')}>
              <span className="msvg" {...raw(MSVG.home[0])} />
            </button>
          </span>
        </div>
      </header>

      <div className="h2-grid">
        <div className="h2-col">
          <Hero
            name={firstName}
            greet={greet}
            hour={hour}
            kind={heroKind}
            working={working}
            waiting={waiting}
            crew={crew}
            earnedToday={earnedToday}
            next={next}
            empty={positions.length === 0}
            now={now}
            pending={pending}
          />
          {next_payouts.length > 0 ? (
            <PayoutSchedule items={next_payouts} now={now} />
          ) : (
            <RewardCard reward={reward} positions={positions} router={router} />
          )}
          <Missions checkin={checkin} teamCount={teamCount} />
        </div>

        <div className="h2-col">
          <WeekCard weekly={weekly} />
          <NextRewards goals={goals} />
          <div className="h2-duo">
            <MixRing mix={today_mix} />
            <TeamCard teamStats={team_stats} settings={settings} />
          </div>
          <Activity rows={transactions.slice(0, 5)} />
        </div>
      </div>
    </div>
  );
}
