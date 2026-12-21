'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Robot from '../../../../components/Robot.js';
import { useApi, useNow, AnimatedNumber } from '../../../../components/ui.js';
import { peso } from '../../../../lib/format.js';
import { ROBOT_META } from '../../../../lib/catalog.js';

const DAY_MS = 86400000;
const TZ = 'Asia/Manila';

const fmtLongDate = (ts) => new Date(ts).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: TZ,
});
const fmtShortDate = (ts) => new Date(ts).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', timeZone: TZ,
});
const fmtRefTime = (ts) => new Date(ts).toLocaleTimeString('en-GB', {
  hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ,
});

const refCode = (row) => `EP-${String(row.id).padStart(7, '0')}`;

function fmtCountdown(ms) {
  if (ms <= 0) return '00:00:00';
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(total % 60)}`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function deriveDetail(p, nowMs) {
  const done = !!(p.is_complete || p.closed_at);
  const N = Math.max(1, Number(p.plan_days || 200));
  const paid = Math.max(0, Number(p.earning_day || 0));
  const principal = Number(p.principal || 0);
  const extraWait = Number(p.extra_wait_days || 0) || 0;
  const activeMs = new Date(p.active_at).getTime();
  const waitUntil = activeMs + (1 + extraWait) * DAY_MS;
  const st = done ? 'done' : nowMs < waitUntil ? 'wait' : 'work';

  const rawRates = Array.isArray(p.rates) ? p.rates : null;
  const flat = Number(p.total_pct || 0) / N;
  const rates = rawRates && rawRates.length
    ? Array.from({ length: N }, (_, i) => Number(rawRates[i] ?? rawRates[rawRates.length - 1] ?? flat))
    : Array.from({ length: N }, () => flat);

  const day = done ? N : st === 'wait' ? 0 : Math.min(paid + 1, N);
  const total = rates.reduce((s, r) => s + (principal * r) / 100, 0);
  const earned = Number(p.earned_so_far || 0);
  const remaining = done ? 0 : rates.slice(paid).reduce((s, r) => s + (principal * r) / 100, 0);

  let dueAt = null;
  let dueLabel = '';
  if (st === 'wait') {
    dueAt = waitUntil;
    const left = dueAt - nowMs;
    dueLabel = left > 0 ? (extraWait > 0 ? 'Activates in' : 'First payout in') : 'Activating';
  } else if (st === 'work') {
    dueAt = activeMs + (Math.min(paid, N - 1) + 1 + extraWait) * DAY_MS;
    const left = dueAt - nowMs;
    dueLabel = left > 0 ? (paid === 0 ? 'First payout in' : 'Next payout') : 'Paying out now';
  }

  return {
    p,
    st,
    kind: ROBOT_META[p.kind] ? p.kind : 'nova',
    N,
    paid,
    day,
    rates,
    remaining,
    earned,
    total,
    dueAt,
    dueLabel,
    lo: Math.min(...rates),
    hi: Math.max(...rates),
    principal,
  };
}

function dayState(it, idx) {
  return it.st === 'done' || idx < it.paid ? 'paid' : idx === it.paid ? 'now' : '';
}

function OdSkeleton() {
  return (
    <div className="od-grid od-sk" aria-busy="true" aria-label="Loading your bot">
      <div className="od-col">
        <div className="od-hero sk">
          <span className="b c" />
          <span className="b" style={{ width: '40%' }} />
          <span className="b l" />
        </div>
        <div className="od-card sk">
          <span className="b" style={{ width: '50%' }} />
          <span className="b g" />
        </div>
      </div>
      <div className="od-col">
        <div className="od-card sk">
          {[0, 1, 2, 3, 4].map((e) => <span key={e} className="b" />)}
        </div>
        <div className="od-log sk">
          <span className="b" />
          <span className="b" />
          <span className="b" />
        </div>
      </div>
    </div>
  );
}

function OdMissing() {
  return (
    <div className="od-miss" role="alert">
      <Robot kind="sprout" size={92} mood="sleep" talk={false} />
      <h2>Bot not found</h2>
      <p>This bot is not in your fleet.</p>
      <Link href="/app/positions" className="fl-btn primary">Back to My fleet</Link>
    </div>
  );
}

function Hero({ it, now }) {
  const meta = ROBOT_META[it.kind] || ROBOT_META.nova;
  const progress = it.total > 0 ? Math.min(1, it.earned / it.total) : 0;
  const left = (it.dueAt ?? now) - now;

  return (
    <section className={`od-hero ${it.st}`} aria-labelledby="od-name">
      <span className="od-hero-glow" aria-hidden="true" />
      <span className="od-hero-grid" aria-hidden="true" />
      <div className="od-hero-bot">
        {it.st === 'work' && (
          <span className="fl-coins od-coins" aria-hidden="true">
            <i>₱</i><i>₱</i><i>₱</i>
          </span>
        )}
        <Robot
          kind={it.kind}
          size={132}
          mood={it.st === 'done' ? 'sleep' : it.st === 'wait' ? 'idle' : 'work'}
          talk
        />
        <span className="fl-pad od-pad" aria-hidden="true" />
      </div>
      <h2 id="od-name" className="od-name">{`${meta.name} · L${meta.level}`}</h2>
      <small className="od-lab">Earned so far</small>
      <AnimatedNumber
        as="b"
        className="od-amt mono"
        aria-live="off"
        value={it.earned}
        duration={1200}
        format={(n) => peso(n)}
      />
      <span className="od-of mono">{`of ${peso(it.total)} total`}</span>
      <div
        className="od-hbar"
        role="progressbar"
        aria-label="Earned of total"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(100 * progress)}
      >
        <i style={{ width: `${100 * progress}%` }} />
      </div>
      {it.st === 'done' ? (
        <span className="od-pill done">
          <span aria-hidden="true">✓</span>
          {' Completed · all payouts received'}
        </span>
      ) : (
        <span
          className={`od-pill ${it.st}`}
          role="timer"
          aria-label={`${it.dueLabel} ${fmtCountdown(left)}`}
        >
          <i aria-hidden="true" />
          <span>
            {left > 0
              ? it.st === 'wait'
                ? 'Starts in'
                : it.paid === 0
                  ? 'First payout'
                  : 'Next payout'
              : 'Paying out now'}
          </span>
          {left > 0 && <b className="mono">{fmtCountdown(left)}</b>}
        </span>
      )}
    </section>
  );
}

function OdDots({ it }) {
  return (
    <ol
      className={`od-dots${it.N > 60 ? ' tight' : ''}`}
      aria-label={`${Math.min(it.paid, it.N)} of ${it.N} days paid`}
    >
      {Array.from({ length: it.N }, (_, idx) => {
        const cls = dayState(it, idx);
        return (
          <li
            key={idx}
            className={cls}
            style={{ '--i': idx }}
            aria-label={`Day ${idx + 1}${cls === 'paid' ? ', paid' : cls === 'now' ? ', today' : ''}`}
          >
            {cls === 'paid' && (
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 6.2l2 2 4-4.4" />
              </svg>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function OdWeeks({ it }) {
  const totalWeeks = Math.ceil(it.N / 7);
  const current = it.st === 'done'
    ? totalWeeks - 1
    : Math.min(totalWeeks - 1, Math.floor(it.paid / 7));
  const [sel, setSel] = useState(current);

  useEffect(() => { setSel(current); }, [current]);

  const start = 7 * sel;
  const end = Math.min(it.N, start + 7);

  return (
    <>
      <div className="od-weeks" role="group" aria-label={`${totalWeeks} weeks`}>
        {Array.from({ length: totalWeeks }, (_, idx) => {
          const ws = 7 * idx;
          const we = Math.min(it.N, ws + 7);
          const paid = it.st === 'done'
            ? we - ws
            : Math.max(0, Math.min(we, it.paid) - ws);
          const frac = paid / (we - ws);
          const cls = `od-wk${frac >= 1 ? ' full' : ''}${idx === current && it.st !== 'done' ? ' cur' : ''}${idx === sel ? ' sel' : ''}`;
          return (
            <button
              key={idx}
              type="button"
              className={cls}
              style={{ '--f': frac, '--i': idx }}
              aria-pressed={idx === sel}
              aria-label={`Week ${idx + 1}: ${paid} of ${we - ws} days paid`}
              onClick={() => setSel(idx)}
            >
              <i />
            </button>
          );
        })}
      </div>
      <div className="od-week">
        <div className="od-week-h">
          <b>{`Week ${sel + 1} of ${totalWeeks}`}</b>
          <span className="mono">{`Days ${start + 1}–${end}`}</span>
        </div>
        <ol className="od-week-days">
          {Array.from({ length: end - start }, (_, idx) => {
            const n = start + idx;
            const cls = dayState(it, n);
            return (
              <li
                key={n}
                className={cls}
                style={{ '--i': idx }}
                aria-label={`Day ${n + 1}${cls === 'paid' ? ', paid' : cls === 'now' ? ', today' : ''}`}
              >
                <span className="od-wd">
                  {cls === 'paid' && (
                    <svg viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M3 6.2l2 2 4-4.4" />
                    </svg>
                  )}
                </span>
                <small className="mono" aria-hidden="true">{n + 1}</small>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}

function DaysCard({ it }) {
  const left = Math.max(0, it.N - it.paid);
  const n = it.st === 'done' ? it.N : it.st === 'wait' ? 0 : it.day;
  return (
    <section className="od-card od-days" aria-labelledby="od-days-t">
      <div className="od-card-h">
        <div>
          <h3 id="od-days-t">Working days</h3>
          <p className="mono">{`Day ${n} / ${it.N}`}</p>
        </div>
        <span className={`od-chip${left === 0 ? ' done' : ''}`}>
          {left === 0 ? 'Completed' : left === 1 ? '1 day left' : `${left} days left`}
        </span>
      </div>
      {it.N <= 100 ? <OdDots it={it} /> : <OdWeeks it={it} />}
      <div className="od-legend" aria-hidden="true">
        <span><i className="paid" />Paid</span>
        {it.st !== 'done' && <span><i className="now" />Today</span>}
        <span><i />Upcoming</span>
      </div>
    </section>
  );
}

function DetailsCard({ it }) {
  const principal = it.principal;
  const total = it.total;
  const createdMs = new Date(it.p.created_at).getTime();
  const flat = it.lo === it.hi;
  const rows = [
    ['Bot price', peso(principal)],
    ['Daily output', flat
      ? peso((principal * it.lo) / 100)
      : `${peso((principal * it.lo) / 100)} – ${peso((principal * it.hi) / 100)}`, 'gold'],
    ['Activated on', fmtLongDate(createdMs)],
    ['Expiry date', fmtLongDate(createdMs + DAY_MS * it.N)],
    ['Total output', peso(total), 'up'],
    ['Status', it.st === 'done' ? 'Ended' : 'Working', it.st === 'done' ? 'ended' : 'working'],
  ];
  return (
    <section className="od-card od-det" aria-labelledby="od-det-t">
      <div className="od-card-h">
        <h3 id="od-det-t">Details</h3>
        <span className="od-id mono" data-notranslate="true">{`#${it.p.id}`}</span>
      </div>
      <dl>
        {rows.map(([label, value, tone]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className={`mono${tone ? ` ${tone}` : ''}`}>
              {tone === 'working' || tone === 'ended' ? (
                <span className={`od-st ${tone}`}>
                  <i aria-hidden="true" />
                  {value}
                </span>
              ) : value}
            </dd>
          </div>
        ))}
      </dl>
      {it.st === 'done' && (
        <Link href={`/app/bots/${it.kind}`} className="fl-btn primary od-again">
          Hire again <span aria-hidden="true">→</span>
        </Link>
      )}
    </section>
  );
}

function LogPanel({ it, now, log, total: count, err, busy, onMore }) {
  const [copied, setCopied] = useState(null);
  const [failed, setFailed] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const onCopy = async (e) => {
    const ok = await copyText(refCode(e));
    setCopied(ok ? e.id : null);
    setFailed(ok ? null : e.id);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCopied(null);
      setFailed(null);
    }, ok ? 1600 : 2600);
  };

  const left = (it.dueAt ?? now) - now;

  return (
    <section className="od-log" aria-labelledby="od-log-t">
      <div className="od-log-h">
        <h3 id="od-log-t">Output log</h3>
        {count > 0 && (
          <span className="mono">{count === 1 ? '1 payout' : `${count} payouts`}</span>
        )}
      </div>
      {err && log.length === 0 ? (
        <p className="od-log-empty">Couldn’t load payouts. Pull to refresh.</p>
      ) : log.length === 0 ? (
        <div className="od-log-empty">
          <b>No payouts yet</b>
          {it.st !== 'done' && (
            <span className="mono">
              {left > 0
                ? `Your first payout lands in ${fmtCountdown(left)}`
                : 'Your first payout is on its way'}
            </span>
          )}
        </div>
      ) : (
        <>
          <ul className="od-rows">
            {log.map((e, idx) => (
              <li key={e.id} style={{ '--i': Math.min(idx, 12) }}>
                <span className="od-r-d">
                  <b>{fmtShortDate(e.created_at)}</b>
                  <small className="mono">{`Day ${count - idx}`}</small>
                </span>
                <span
                  className={`od-r-ref mono${failed === e.id ? ' sel' : ''}`}
                  data-notranslate="true"
                  title={`${fmtShortDate(e.created_at)} ${fmtRefTime(e.created_at)}`}
                >
                  {refCode(e)}
                </span>
                <b className="od-r-amt mono">{`+${peso(e.amount)}`}</b>
                <button
                  type="button"
                  className={`od-copy${copied === e.id ? ' ok' : ''}`}
                  onClick={() => onCopy(e)}
                  aria-label={copied === e.id ? 'Copied' : `Copy reference ${refCode(e)}`}
                >
                  {copied === e.id ? (
                    <>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 12.5l4.2 4.2L19 7" />
                      </svg>
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      {failed === e.id && <span className="no">Hold to copy</span>}
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
                        <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
                      </svg>
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
          {log.length < count && (
            <button
              type="button"
              className="od-more"
              onClick={onMore}
              disabled={busy}
              aria-busy={busy}
            >
              {busy ? 'Loading…' : 'Show more'}
              <span className="mono">{`${log.length} / ${count}`}</span>
            </button>
          )}
        </>
      )}
      <span className="od-sr" role="status" aria-live="polite">
        {copied != null ? 'Copied' : failed != null ? 'Hold to copy' : ''}
      </span>
    </section>
  );
}

export default function PositionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const posId = Number(params?.id);
  const validId = Number.isFinite(posId) && posId > 0;

  const { data, loading, error, reload } = useApi(
    validId ? `/api/positions/${posId}?limit=20` : null
  );
  const now = useNow(1000);

  const matched = !!(data && data.position && Number(data.position.id) === posId);
  const p = matched ? data.position : null;

  const [log, setLog] = useState([]);
  const [total, setTotal] = useState(0);
  const [errLog, setErrLog] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!matched) return;
    setLog(Array.isArray(data.earnings) ? data.earnings : []);
    setTotal(Number(data.count || 0));
    setErrLog(false);
  }, [data, matched]);

  useEffect(() => {
    const refresh = () => { reload({ silent: true }); };
    window.addEventListener('alon-refresh', refresh);
    return () => window.removeEventListener('alon-refresh', refresh);
  }, [reload]);

  const detail = p ? deriveDetail(p, now) : null;
  const overdue = !!(detail && detail.st === 'work' && detail.dueAt != null && now >= detail.dueAt);

  useEffect(() => {
    if (!overdue) return undefined;
    const t = setTimeout(() => { reload({ silent: true }); }, 8000);
    return () => clearTimeout(t);
  }, [overdue, detail?.dueAt, reload]);

  const onMore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/positions/${posId}?offset=${log.length}&limit=20`, {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        setErrLog(true);
        return;
      }
      const j = await res.json();
      setErrLog(false);
      setLog((prev) => [
        ...prev,
        ...(j.earnings || []).filter((e) => !prev.some((x) => x.id === e.id)),
      ]);
      setTotal(Number(j.count ?? total));
    } catch {
      setErrLog(true);
    } finally {
      setBusy(false);
    }
  };

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push('/app/positions');
  };

  const meta = detail ? (ROBOT_META[detail.kind] || ROBOT_META.nova) : null;

  return (
    <div className="dash fl od">
      <header className="fl-head">
        <button type="button" className="fl-icon" aria-label="Go back" onClick={goBack}>
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h1>Bot details</h1>
        <span aria-hidden="true" />
      </header>

      {!detail && (loading || (matched && !error)) ? <OdSkeleton /> : null}

      {detail && meta ? (
        <div
          className="od-grid"
          style={{ '--fa': meta.a, '--fb': meta.b }}
        >
          <div className="od-col">
            <Hero it={detail} now={now} />
            <DaysCard it={detail} />
          </div>
          <div className="od-col">
            <DetailsCard it={detail} />
            <LogPanel
              it={detail}
              now={now}
              log={log}
              total={total}
              err={errLog}
              busy={busy}
              onMore={onMore}
            />
          </div>
        </div>
      ) : null}

      {!detail && !loading && !(matched && !error) ? <OdMissing /> : null}
    </div>
  );
}
