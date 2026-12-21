'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { api, publishBalance, reducedMotion } from '../ui.js';
import { peso } from '../../lib/format.js';

const CACHE_KEY = 'bota-gc-history';
const CONFETTI = ['#3BB6FF', '#8B5CF6', '#FFC23A', '#FF7AB6', '#3DDC97', '#FFFFFF'];
const EMPTY = Array(8).fill('');

const ERROR_COPY = {
  invalid: "Hmm, that code doesn't match any gift. Check each letter and try again.",
  already_used: "You've already used this code. Each code works once per member.",
  expired: 'This code has expired. Keep an eye on our events for the next one!',
  used_up: 'So popular! This code has been fully claimed already.',
  disabled: "This code isn't active anymore.",
  too_many: 'Too many tries for now. Take a short break and try again in about 10 minutes.',
  members_only: 'Gift codes are for member accounts only.',
  network: "We couldn't reach the server. Check your connection and try again.",
  generic: "We couldn't use the code just now. Please try again in a moment.",
};

const sanitize = (value) => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const isReduced = () => reducedMotion();

function mapError(err) {
  const code = err?.code;
  if (code === 'not_found') return ERROR_COPY.invalid;
  if (code === 'already_used') return ERROR_COPY.already_used;
  if (code === 'expired') return ERROR_COPY.expired;
  if (code === 'exhausted') return ERROR_COPY.used_up;
  if (code === 'inactive') return ERROR_COPY.disabled;
  if (code === 'too_many') return ERROR_COPY.too_many;
  if (err?.status === 403 || /member/i.test(String(err?.message || ''))) return ERROR_COPY.members_only;
  if (err?.status === 429) return ERROR_COPY.too_many;
  if (!err?.status) return ERROR_COPY.network;
  return ERROR_COPY.generic;
}

function useAnimatedNumber(value, duration = 1000) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (isReduced() || value === 0) {
      setDisplay(value);
      return undefined;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setDisplay(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return display;
}

function Ticket({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 64 40" aria-hidden="true">
      <defs>
        <linearGradient id="gcTk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE58A" />
          <stop offset=".55" stopColor="#FFC23A" />
          <stop offset="1" stopColor="#F29A00" />
        </linearGradient>
      </defs>
      <path d="M6 4h52a3 3 0 0 1 3 3v8a5 5 0 0 0 0 10v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-8a5 5 0 0 0 0-10V7a3 3 0 0 1 3-3z" fill="url(#gcTk)" stroke="#C77F00" strokeWidth="1.4" />
      <path d="M44 7v26" stroke="#C77F00" strokeWidth="1.4" strokeDasharray="2.4 2.4" />
      <path d="M52 14.5l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z" fill="#fff" opacity=".9" />
      <rect x="10" y="13" width="26" height="4" rx="2" fill="#8A5200" opacity=".55" />
      <rect x="10" y="21" width="18" height="4" rx="2" fill="#8A5200" opacity=".35" />
      <path d="M8 8h20" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function GiftBox({ open }) {
  return (
    <svg className={`gc-box${open ? ' open' : ''}`} viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <linearGradient id="gcBx" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9A7BFF" />
          <stop offset="1" stopColor="#5B3FD6" />
        </linearGradient>
        <linearGradient id="gcLd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7FD0FF" />
          <stop offset="1" stopColor="#3B8BFF" />
        </linearGradient>
        <linearGradient id="gcRb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE58A" />
          <stop offset=".55" stopColor="#FFC23A" />
          <stop offset="1" stopColor="#E89A00" />
        </linearGradient>
        <radialGradient id="gcIn" cx=".5" cy=".3" r=".7">
          <stop offset="0" stopColor="#FFF6C2" />
          <stop offset="1" stopColor="#FFC23A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="48" cy="91" rx="32" ry="3.5" className="gc-box-sh" />
      <ellipse className="gc-box-glow" cx="48" cy="44" rx="30" ry="14" fill="url(#gcIn)" />
      <rect x="14" y="44" width="68" height="44" rx="8" fill="url(#gcBx)" />
      <rect x="14" y="44" width="68" height="7" fill="#000" opacity=".12" />
      <rect x="42" y="44" width="12" height="44" fill="url(#gcRb)" />
      <g className="gc-lid">
        <rect x="9" y="32" width="78" height="15" rx="6" fill="url(#gcLd)" />
        <rect x="42" y="32" width="12" height="15" fill="url(#gcRb)" />
        <path d="M48 32c-5-10-18-12-18-5s11 5 18 5zM48 32c5-10 18-12 18-5s-11 5-18 5z" fill="url(#gcRb)" stroke="#C77F00" strokeWidth="1.2" />
        <circle cx="48" cy="32" r="3.6" fill="#E89A00" />
        <path d="M16 37h14" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function HistorySkeleton() {
  return (
    <div className="gc-list" aria-busy="true" aria-label="Loading your codes">
      {[0, 1].map((i) => <div key={i} className="gc-sk" />)}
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

export default function GiftCodeMobile() {
  const router = useRouter();
  const [chars, setChars] = useState(EMPTY);
  const [phase, setPhase] = useState('idle');
  const [error, setError] = useState(null);
  const [bumpKey, setBumpKey] = useState(0);
  const [revealAmount, setRevealAmount] = useState(0);
  const [revealKey, setRevealKey] = useState(0);
  const [flies, setFlies] = useState([]);
  const [history, setHistory] = useState(null);
  const [freshKey, setFreshKey] = useState(null);
  const inputs = useRef([]);
  const giftRef = useRef(null);
  const timers = useRef([]);

  const after = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
        if (alive && cached) setHistory((prev) => prev ?? cached);
      } catch {}
      try {
        const data = await api('/api/giftcode');
        if (!alive) return;
        const list = Array.isArray(data?.history) ? data.history : [];
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch {}
        setHistory(list);
      } catch {
        if (alive) setHistory((prev) => prev ?? []);
      }
    })();
    return () => {
      alive = false;
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const code = chars.join('');
  const full = code.length === 8 && chars.every(Boolean);

  const focusBox = useCallback((index) => {
    const el = inputs.current[Math.max(0, Math.min(7, index))];
    if (!el) return;
    el.focus();
    el.select();
  }, []);

  const place = useCallback((index, raw) => {
    const clean = sanitize(raw);
    if (!clean) return;
    setError(null);
    const next = [...chars];
    const start = clean.length >= 8 ? 0 : index;
    for (let i = 0; i < clean.length && start + i < 8; i++) next[start + i] = clean[i];
    setChars(next);
    focusBox(Math.min(7, start + clean.length));
  }, [chars, focusBox]);

  const flyCoins = useCallback(() => {
    const rect = giftRef.current?.getBoundingClientRect();
    const wallet = [...document.querySelectorAll('.an-wallet')].find((el) => el.getClientRects().length > 0);
    const wr = wallet?.getBoundingClientRect();
    if (!rect || isReduced()) {
      window.dispatchEvent(new Event('alon-refresh'));
      return;
    }
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + 0.3 * rect.height;
    const land = !!wr && wr.width > 0 && wr.height > 0;
    const tx = land ? wr.left + 18 : cx;
    const ty = land ? wr.top + wr.height / 2 : cy - 160;
    const now = Date.now();
    setFlies(Array.from({ length: 8 }, (_, i) => ({
      id: now + i,
      x: cx + (i - 3.5) * 7,
      y: cy,
      dx: tx - cx - (i - 3.5) * 7,
      dy: ty - cy,
      delay: 60 * i,
      land,
    })));
    after(() => {
      window.dispatchEvent(new Event('alon-refresh'));
      if (wallet && land) {
        wallet.classList.remove('gc-bump');
        void wallet.offsetWidth;
        wallet.classList.add('gc-bump');
        after(() => wallet.classList.remove('gc-bump'), 700);
      }
    }, 1040);
    after(() => setFlies([]), 1480);
  }, [after]);

  const submit = useCallback(async () => {
    if (!full || phase !== 'idle') return;
    setError(null);
    setPhase('busy');
    try {
      const res = await api('/api/giftcode', { method: 'POST', body: { code } });
      const amount = Number(res.amount) || 0;
      const serverHistory = Array.isArray(res.history) ? res.history : null;
      const row = serverHistory?.[0] || { code: res.code ?? code, amount, created_at: new Date().toISOString() };
      setRevealAmount(amount);
      setRevealKey((k) => k + 1);
      setPhase('reveal');
      if (res.balance != null) publishBalance(res.balance);
      setHistory((prev) => {
        const next = serverHistory || [row, ...(prev || [])];
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch {}
        return next;
      });
      setFreshKey(`${row.code}${row.created_at}`);
      after(flyCoins, 1300 * (isReduced() ? 0 : 1));
      after(() => setPhase('idle'), isReduced() ? 1200 : 3400);
    } catch (err) {
      setError(mapError(err));
      setBumpKey((k) => k + 1);
      setPhase('idle');
      if (err?.code === 'not_found' || err?.code === 'already_used') after(() => focusBox(7), 0);
    }
  }, [full, phase, code, after, flyCoins, focusBox]);

  const back = () => {
    if (window.history.length > 1) router.back();
    else router.push('/app');
  };

  const list = history ?? [];
  const totalEarned = list.reduce((s, h) => s + Number(h.amount || 0), 0);
  const shown = useAnimatedNumber(phase === 'reveal' ? revealAmount : 0, 1100);
  const idle = phase === 'idle';
  const busy = phase === 'busy';
  const revealing = phase === 'reveal';
  const mood = busy ? 'wow' : revealing ? 'star' : error ? 'dizzy' : full ? 'happy' : 'wink';
  const historyCount = list.length;
  const highlight = freshKey;

  return (
    <>
      <div className="dash gc">
        <header className="gc-head">
          <button type="button" className="gc-back" aria-label="Go back" onClick={back}>
            <BackIcon />
          </button>
          <div>
            <h1>Gift code</h1>
            <p>Got a code at an event or from the community? Enter it to add the reward to your wallet.</p>
          </div>
        </header>

        <div className="gc-grid">
          <div className="gc-col">
            <section className={`gc-card gc-main ph-${phase}`} aria-labelledby="gc-label">
              <span className="gc-orb a" aria-hidden="true" />
              <span className="gc-orb b" aria-hidden="true" />
              <div className="gc-stage" aria-hidden="true">
                <div key={`b${bumpKey}`} className={`gc-bot${revealing ? ' jump' : ''}${error ? ' no' : ''}`}>
                  <Robot kind="zippy" size={96} mood={mood} talk={false} />
                </div>
                <div className="gc-wave">
                  <Ticket className="gc-ticket" />
                </div>
                <span className="gc-spark s1" />
                <span className="gc-spark s2" />
                <span className="gc-spark s3" />
              </div>

              <label id="gc-label" className="gc-eye" htmlFor="gc-box-0">Gift code</label>
              <div
                key={`s${bumpKey}`}
                className={`gc-boxes${error ? ' bad' : ''}${full ? ' full' : ''}`}
                role="group"
                aria-label="Gift code, 8 characters"
                aria-describedby="gc-hint"
              >
                {chars.map((ch, i) => (
                  <input
                    key={i}
                    id={`gc-box-${i}`}
                    ref={(el) => { inputs.current[i] = el; }}
                    className={`gc-box-in${ch ? ' on' : ''}`}
                    style={{ '--i': i }}
                    value={ch}
                    inputMode="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={8}
                    disabled={!idle}
                    aria-label={`Character ${i + 1} of 8`}
                    onChange={(e) => {
                      const clean = sanitize(e.target.value);
                      if (!clean) {
                        const next = [...chars];
                        next[i] = '';
                        setChars(next);
                        return;
                      }
                      place(
                        i,
                        clean.length > 1 && ch && clean.startsWith(ch)
                          ? clean.slice(1)
                          : clean.length > 1 && ch && clean.endsWith(ch)
                            ? clean.slice(0, -1)
                            : clean
                      );
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace') {
                        e.preventDefault();
                        setError(null);
                        const next = [...chars];
                        if (next[i]) {
                          next[i] = '';
                          setChars(next);
                        } else if (i > 0) {
                          next[i - 1] = '';
                          setChars(next);
                          focusBox(i - 1);
                        }
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        focusBox(i - 1);
                      } else if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        focusBox(i + 1);
                      } else if (e.key === 'Enter' && full) {
                        e.preventDefault();
                        submit();
                      }
                    }}
                    onPaste={(e) => {
                      e.preventDefault();
                      place(i, e.clipboardData.getData('text'));
                    }}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                ))}
                {busy ? <span className="gc-scan" aria-hidden="true" /> : null}
              </div>

              <p id="gc-hint" className="gc-hint">
                {full && !error ? 'All set! Tap the button to claim it.' : 'Type or paste the code you received'}
              </p>
              {error ? (
                <p key={`e${bumpKey}`} className="gc-err" role="alert">
                  <span aria-hidden="true">!</span>
                  {error}
                </p>
              ) : null}
              <button
                type="button"
                className={`gc-cta${busy ? ' busy' : ''}`}
                disabled={!full || !idle}
                onClick={submit}
              >
                {busy ? (
                  <>
                    <span className="gc-dots" aria-hidden="true"><i /><i /><i /></span>
                    <span>Checking your code…</span>
                  </>
                ) : (
                  <>
                    <span className="gc-cta-ic" aria-hidden="true">🎁</span>
                    <span>Use the code</span>
                  </>
                )}
              </button>

              {revealing ? (
                <div key={`r${revealKey}`} className="gc-reveal" role="status" aria-live="polite">
                  <div className="gc-gift" ref={giftRef}>
                    <span className="gc-rays" aria-hidden="true" />
                    <GiftBox open />
                    <span className="gc-coins" aria-hidden="true">
                      {Array.from({ length: 14 }, (_, i) => (
                        <i
                          key={i}
                          style={{
                            '--a': `${-165 + (150 * i) / 13}deg`,
                            '--d': `${64 + (i % 3) * 18}px`,
                            '--t': `${180 + 16 * i}ms`,
                          }}
                        />
                      ))}
                    </span>
                  </div>
                  <small>Gift unlocked</small>
                  <b>+{peso(shown)}</b>
                  <span>Added to your wallet</span>
                  <div className="gc-confetti" aria-hidden="true">
                    {Array.from({ length: 30 }, (_, i) => (
                      <i
                        key={i}
                        style={{
                          '--x': `${(37 * i) % 100}%`,
                          '--c': CONFETTI[i % CONFETTI.length],
                          '--r': `${(53 * i) % 360}deg`,
                          '--dl': `${200 + (i % 7) * 50}ms`,
                          '--dr': `${1.5 + (i % 5) * 0.2}s`,
                          '--sw': `${(i % 3 - 1) * 26}px`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </section>

            <p className="gc-how">
              <span aria-hidden="true">✦</span>
              {' '}Codes are 8 letters or numbers. Each code works once per member, and some codes expire or run out, so use yours soon.
            </p>
          </div>

          <div className="gc-col">
            <section className="gc-card" aria-labelledby="gc-hist-h">
              <div className="gc-sec-h">
                <h2 id="gc-hist-h">My used codes</h2>
                {history && history.length > 0 ? (
                  <span>{historyCount} code{historyCount === 1 ? '' : 's'} · {peso(totalEarned)}</span>
                ) : null}
              </div>
              {history === null ? (
                <HistorySkeleton />
              ) : history.length === 0 ? (
                <div className="gc-empty">
                  <div className="gc-hug" aria-hidden="true">
                    <Robot kind="sprout" size={84} mood="heart" talk={false} />
                    <svg className="gc-hug-gift" viewBox="0 0 40 36">
                      <rect x="5" y="14" width="30" height="20" rx="4" fill="#8B5CF6" />
                      <rect x="3" y="9" width="34" height="7" rx="3" fill="#3BB6FF" />
                      <rect x="17" y="9" width="6" height="25" fill="#FFC23A" />
                      <path d="M20 9c-2.5-5-9-6-9-2.5S16.5 9 20 9zM20 9c2.5-5 9-6 9-2.5S23.5 9 20 9z" fill="#FFC23A" />
                    </svg>
                    <span className="gc-heart h1">♥</span>
                    <span className="gc-heart h2">♥</span>
                  </div>
                  <b>No codes used yet</b>
                  <p>When you claim a gift code, it shows up here with the amount and date.</p>
                </div>
              ) : (
                <ul className="gc-list">
                  {history.map((h, i) => (
                    <li key={h.id ?? `${h.code}${h.created_at}`} className={highlight === `${h.code}${h.created_at}` ? 'fresh' : ''} style={{ '--i': Math.min(i, 12) }}>
                      <span className="ic" aria-hidden="true"><Ticket /></span>
                      <span className="t">
                        <b className="mono">{h.code}</b>
                        <small>
                          {new Date(h.created_at).toLocaleString('en-PH', {
                            month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila',
                          })}
                        </small>
                      </span>
                      <span className="a">+{peso(h.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>

      {flies.length > 0 && typeof document !== 'undefined' ? createPortal(
        <div className="gc-fly-layer" aria-hidden="true">
          {flies.map((f) => (
            <span
              key={f.id}
              className={`gc-fly${f.land ? '' : ' fade'}${f.id === flies[0].id ? ' lead' : ''}`}
              style={{ left: `${f.x}px`, top: `${f.y}px`, '--dx': `${f.dx}px`, '--dy': `${f.dy}px`, '--dl': `${f.delay}ms` }}
            >
              <span className="y"><i>{f.id === flies[0].id ? '+₱' : '₱'}</i></span>
            </span>
          ))}
        </div>,
        document.body
      ) : null}
    </>
  );
}
