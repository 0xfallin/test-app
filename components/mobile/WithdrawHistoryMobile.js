'use client';

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApi } from '../ui.js';
import { peso } from '../../lib/format.js';
import {
  channelLabel,
  maskNum,
  copyText,
  SavedToast,
  WalletTile,
} from './payoutShared.js';

const TABS = [
  { k: 'all', label: 'All' },
  { k: 'run', label: 'In progress' },
  { k: 'ok', label: 'Completed' },
  { k: 'bad', label: 'Unsuccessful' },
];

const MANILA = 'Asia/Manila';

function groupFor(status) {
  if (status === 'paid') return 'ok';
  if (status === 'failed' || status === 'rejected') return 'bad';
  return 'run';
}

const DETAIL_FMT = new Intl.DateTimeFormat('en-PH', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: MANILA,
});

const STEP_FMT = new Intl.DateTimeFormat('en-PH', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: MANILA,
});

function fmtDetail(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return DETAIL_FMT.format(d);
}

function fmtStep(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return STEP_FMT.format(d);
}

const StepCheck = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" />
  </svg>
);
const StepX = () => (
  <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" aria-hidden="true">
    <path d="M7 7l10 10M17 7 7 17" />
  </svg>
);
const CopyIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" />
  </svg>
);
const Chevron = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
const ChevronDown = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const Timeline = memo(function Timeline({ w }) {
  const failed = w.status === 'failed' || w.status === 'rejected';
  let processing;
  if (w.status === 'pending') {
    processing = { label: 'Processing', sub: 'Waiting for approval', at: null, state: 'now' };
  } else if (w.status === 'rejected') {
    processing = { label: 'Processing', sub: 'Not approved', at: null, state: 'todo' };
  } else if (w.status === 'processing') {
    processing = { label: 'Processing', sub: 'Approved · being sent', at: null, state: 'now' };
  } else {
    processing = { label: 'Processing', at: null, state: 'done' };
  }

  const steps = [
    { label: 'Requested', at: w.created_at, state: 'done' },
    processing,
    failed
      ? {
          label: 'Unsuccessful',
          sub: w.admin_note
            ? `${w.admin_note} The money is back in your wallet.`
            : 'The money is back in your wallet',
          at: w.settled_at,
          state: 'bad',
        }
      : {
          label: 'Sent',
          sub: w.status === 'paid'
            ? `To ${channelLabel(w)} ${maskNum(w.account_number)}`
            : undefined,
          at: w.status === 'paid' ? w.settled_at : null,
          state: w.status === 'paid' ? 'done' : 'todo',
        },
  ];

  return (
    <ol className="wh-tl">
      {steps.map((step, i) => (
        <li
          key={step.label}
          className={`wh-step ${step.state === 'bad' ? 'done bad' : step.state}`}
          style={{ '--k': i }}
        >
          <span className="wh-dot">
            {step.state === 'done' ? <StepCheck /> : step.state === 'bad' ? <StepX /> : null}
          </span>
          <span>
            <b>{step.label}</b>
            {step.sub ? <small>{step.sub}</small> : null}
          </span>
          <time>{fmtStep(step.at)}</time>
        </li>
      ))}
    </ol>
  );
});

const WithdrawalCard = memo(function WithdrawalCard({ w, i, open, hit, onToggle, onCopy }) {
  const group = groupFor(w.status);
  return (
    <article
      id={`wd-${w.id}`}
      className={`wh-card pw-in${open ? ' open' : ''}${hit ? ' hit' : ''}`}
      style={{ '--i': Math.min(i, 8) }}
      onClick={(e) => {
        if (e.target.closest?.('.wh-x')) return;
        onToggle(w.id);
      }}
    >
      <button
        type="button"
        className="wh-head"
        aria-expanded={open}
        aria-label={`${peso(w.amount)} withdrawal, ${
          group === 'ok' ? 'completed' : group === 'bad' ? 'unsuccessful' : 'in progress'
        }. ${open ? 'Hide details' : 'Show details'}`}
      >
        <span className="wh-top">
          <WalletTile w={{ channel: w.channel }} h={18} className="w-[42px] h-[42px] rounded-[13px]" />
          <span className="wh-amt">
            <b>{peso(w.amount)}</b>
            <small>
              {group === 'bad' ? (
                'Returned to your wallet'
              ) : (
                <>
                  {group === 'ok' ? 'You received' : 'You will receive'} · <strong>{peso(w.net)}</strong>
                </>
              )}
            </small>
          </span>
          <span className={`wh-tag ${group}`}>
            {group === 'ok' ? 'Completed' : group === 'bad' ? 'Unsuccessful' : 'In progress'}
          </span>
        </span>
      </button>

      <div className="wh-body">
        <Timeline w={w} />

        <div className="wh-x" aria-hidden={!open}>
          <div className="wh-x-in">
            <dl className="wh-x-rows">
              <div>
                <dt>Fee</dt>
                <dd>{peso(w.fee)}</dd>
              </div>
              <div>
                <dt>Created on</dt>
                <dd>{fmtDetail(w.created_at)}</dd>
              </div>
              {w.status === 'paid' && w.settled_at ? (
                <div>
                  <dt>Completed on</dt>
                  <dd>{fmtDetail(w.settled_at)}</dd>
                </div>
              ) : null}
              <div>
                <dt>Order no.</dt>
                <dd>
                  <button
                    type="button"
                    className="wh-copy"
                    aria-label="Copy order number"
                    tabIndex={open ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onCopy(String(w.id));
                    }}
                  >
                    <span className="wh-ref" data-notranslate="true">#{w.id}</span>
                    <CopyIcon />
                  </button>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <span className="wh-chev" aria-hidden="true"><ChevronDown /></span>
    </article>
  );
});

export default function WithdrawHistoryMobile() {
  const router = useRouter();
  const { data, error, reload } = useApi('/api/withdrawals');

  const [tab, setTab] = useState('all');
  const [limit, setLimit] = useState(30);
  const [openId, setOpenId] = useState(null);
  const [hitId, setHitId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [hashTarget, setHashTarget] = useState('');
  const [ind, setInd] = useState({ x: 4, w: 0 });

  const tabsRef = useRef(null);
  const copyTimer = useRef(null);
  const scrollTimer = useRef(null);
  const alive = useRef(true);

  const list = data?.withdrawals ?? null;
  const all = useMemo(() => list || [], [list]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(copyTimer.current);
      clearTimeout(scrollTimer.current);
      scrollTimer.current = null;
    };
  }, []);

  const counts = useMemo(() => {
    const out = { all: all.length, run: 0, ok: 0, bad: 0 };
    all.forEach((w) => { out[groupFor(w.status)]++; });
    return out;
  }, [all]);

  const filtered = useMemo(() => {
    if (tab === 'all') return all;
    return all.filter((w) => groupFor(w.status) === tab);
  }, [all, tab]);

  const shown = filtered.slice(0, limit);
  const hasMore = filtered.length > limit;

  const hasPending = all.some((w) => w.status === 'pending' || w.status === 'processing');

  useEffect(() => {
    if (!hasPending) return undefined;
    const iv = setInterval(() => {
      if (document.visibilityState === 'visible') reload({ silent: true });
    }, 15000);
    return () => clearInterval(iv);
  }, [hasPending, reload]);

  useEffect(() => {
    const read = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (h) {
        setHashTarget(h);
        setTab('all');
      }
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  useEffect(() => {
    if (!hashTarget || !list) return;
    const found = list.find((w) => String(w.id) === hashTarget);
    if (!found) {
      if (list.length > limit) setLimit((l) => l + 30);
      return;
    }
    setOpenId(found.id);
    setHitId(found.id);
    setHashTarget('');
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      scrollTimer.current = null;
      const el = document.getElementById(`wd-${found.id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  }, [hashTarget, list, limit]);

  useEffect(() => {
    if (hitId == null) return undefined;
    const t = setTimeout(() => setHitId(null), 1800);
    return () => clearTimeout(t);
  }, [hitId]);

  useLayoutEffect(() => {
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const el = tabsRef.current?.querySelector("button[aria-selected='true']");
      if (!el) return;
      setInd((prev) => (prev.x === el.offsetLeft && prev.w === el.offsetWidth
        ? prev
        : { x: el.offsetLeft, w: el.offsetWidth }));
    };
    measure();
    window.addEventListener('resize', measure);
    const fontsReady = document.fonts?.ready;
    if (fontsReady && typeof fontsReady.then === 'function') {
      fontsReady.then(measure).catch(() => {});
    }
    return () => {
      cancelled = true;
      window.removeEventListener('resize', measure);
    };
  }, [tab, list]);

  const copy = useCallback(async (text) => {
    const ok = await copyText(text);
    if (!ok || !alive.current) return;
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  }, []);

  const toggleCard = useCallback((id) => {
    setOpenId((cur) => (cur === id ? null : id));
  }, []);

  return (
    <div className="dash pw wh-page">
      <header className="pw-head">
        <button
          type="button"
          className="pw-back"
          aria-label="Go back"
          onClick={() => (window.history.length > 1 ? router.back() : router.push('/app/withdraw'))}
        >
          <Chevron />
        </button>
        <h1>Withdrawal history</h1>
      </header>

      {error ? (
        <p role="alert" style={{ margin: '12px 16px', fontSize: 14 }}>
          Couldn't load your withdrawals.{' '}
          <button type="button" className="btn sm" onClick={() => reload()}>Try again</button>
        </p>
      ) : null}

      <div
        ref={tabsRef}
        className="wh-tabs pw-in"
        role="tablist"
        aria-label="Filter withdrawals"
        style={{ '--x': `${ind.x}px`, '--w': `${ind.w}px` }}
      >
        <span className="wh-ind" aria-hidden="true" />
        {TABS.map((t) => (
          <button
            key={t.k}
            type="button"
            role="tab"
            aria-selected={tab === t.k}
            className={tab === t.k ? 'on' : ''}
            onClick={() => setTab(t.k)}
          >
            {t.label}
            {list && counts[t.k] > 0 && t.k !== 'all' ? <em>{counts[t.k]}</em> : null}
          </button>
        ))}
      </div>

      <div className="wh-list">
        {list === null ? (
          [0, 1, 2].map((n) => (
            <div key={n} className="wh-card" style={{ cursor: 'default' }}>
              <div className="wh-top">
                <span className="pw-sk" style={{ width: 42, height: 42 }} />
                <span style={{ flex: 1, display: 'grid', gap: 6 }}>
                  <span className="pw-sk" style={{ height: 18, width: '45%' }} />
                  <span className="pw-sk" style={{ height: 12, width: '60%' }} />
                </span>
              </div>
              <span className="pw-sk" style={{ height: 70 }} />
            </div>
          ))
        ) : null}

        {list !== null && filtered.length === 0 ? (
          <div className="wh-empty pw-in">
            <b>
              {tab === 'all'
                ? 'No withdrawals yet'
                : tab === 'run'
                  ? 'Nothing in progress'
                  : tab === 'ok'
                    ? 'No completed withdrawals yet'
                    : 'No unsuccessful withdrawals'}
            </b>
            <p>
              {tab === 'all'
                ? 'When you withdraw from your wallet, every step shows up here.'
                : 'Your withdrawals in this group will show up here.'}
            </p>
            {tab === 'all' ? (
              <Link href="/app/withdraw" className="pw-cta">Withdraw now</Link>
            ) : null}
          </div>
        ) : null}

        {list !== null ? shown.map((w, i) => (
          <WithdrawalCard
            key={w.id}
            w={w}
            i={i}
            open={openId === w.id}
            hit={hitId === w.id}
            onToggle={toggleCard}
            onCopy={copy}
          />
        )) : null}

        {hasMore ? (
          <button type="button" className="wh-more" onClick={() => setLimit((l) => l + 30)}>
            Show more
          </button>
        ) : null}
      </div>

      {copied ? <SavedToast text="Copied" onDone={() => setCopied(false)} /> : null}
    </div>
  );
}
