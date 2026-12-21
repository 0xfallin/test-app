'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Icon from '../../../components/icons.js';
import { useApi, ErrorBox, PageHead, EmptyState, Spinner, AnimatedNumber } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { peso, TX_META, fmtDateTime } from '../../../lib/format.js';
import useIsMobile from '../../../components/useIsMobile.js';
import ActivityMobile from '../../../components/mobile/ActivityMobile.js';

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color:color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!';
const BTN_PRIMARY = 'text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!';
const BTN_SOFT = 'text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!';
const BTN_GHOST = 'bg-transparent!';
const BTN_SM = 'h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!';
const CHIP_BASE = 'inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent';
const CHIP_TONES = {
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]',
  slate: 'bg-[var(--ap-slate-soft)] text-muted',
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  rose: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  pink: 'bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]',
};
const CARD = 'relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-[var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';
const PAD = 'p-[20px] max-[560px]:p-[16px]';
const CARD_H = 'flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]';
const ROW = 'group flex items-center gap-[12px] p-[13px_2px] border-b [border-bottom-color:color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 last:border-b-0 last:pb-[2px] first:pt-[2px]';
const ROW_IC_BASE = 'w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]';
const ROW_IC_TONES = {
  slate: 'bg-[var(--ap-slate-soft)] text-muted',
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]',
  mint: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  rose: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  bad: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  warn: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  pink: 'bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]',
};
const ROW_TX = 'flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis';
const ROW_AMT = 'text-right flex-none flex flex-col gap-[2px] [&_b]:text-[13.5px] [&_b]:font-[720] [&_b]:tabular-nums [&_small]:text-[10.5px] [&_small]:text-muted';
const MONO = 'font-mono tabular-nums';
const MINI_NOTE = 'text-[11px] leading-[1.5] text-muted';
const LINK = 'inline-flex items-center gap-[4px] font-[650] text-[color:var(--ap-violet)] dark:text-[#E8CABB] text-[13px] cursor-pointer bg-transparent border-0 p-0 hover:underline hover:underline-offset-[3px]';
const STAT_IC_TONES = {
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]',
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  mint: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
};
const segBtnCls = (on) => `inline-flex items-center gap-[6px] h-[34px] px-[14px] rounded-[10px] border-0 text-[12.5px] font-[650] cursor-pointer whitespace-nowrap [transition:transform_.15s_ease,color_.18s_ease,background_.18s_ease,box-shadow_.18s_ease] active:[transform:scale(.97)] ${on ? 'text-ink bg-surface shadow-[0_4px_12px_-6px_rgba(46,30,20,.28),0_0_0_1px_var(--ap-border)]' : 'bg-transparent text-muted hover:text-ink'}`;

function ActivityDesktop() {
  const sp = useSearchParams();
  const initialCat = sp.get('cat') || 'all';
  const [cat, setCat] = useState(initialCat);
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setQ(input.trim()), 350);
    return () => clearTimeout(t);
  }, [input]);

  const url = `/api/activity?cat=${encodeURIComponent(cat)}${q ? `&q=${encodeURIComponent(q)}` : ''}`;
  const { data, loading, error, reload } = useApi(url, [cat, q]);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const items = data.items || [];
  const cats = data.categories || [];
  const counts = data.counts || {};

  const totalIn = items.reduce((s, tx) => s + (Number(tx.amount) > 0 ? Number(tx.amount) : 0), 0);
  const totalOut = items.reduce((s, tx) => s + (Number(tx.amount) < 0 ? Math.abs(Number(tx.amount)) : 0), 0);
  const balance = Number(data.balance || 0);
  const chartItems = items.slice(0, 14).reverse();
  const chartMax = Math.max(1, ...chartItems.map((tx) => Math.abs(Number(tx.amount) || 0)));

  const summary = [
    { label: 'Wallet balance', value: balance, fmt: (n) => peso(n), icon: 'wallet', tone: 'violet' },
    { label: 'Entries', value: items.length, fmt: (n) => Math.round(n).toLocaleString('en-PH'), icon: 'list', tone: 'sky' },
    { label: 'Total in', value: totalIn, fmt: (n) => peso(n), icon: 'trend', tone: 'mint' },
    { label: 'Total out', value: totalOut, fmt: (n) => peso(n), icon: 'withdraw', tone: 'gold' },
  ];

  return (
    <div>
      <PageHead
        icon="activity"
        eyebrow="Wallet ledger"
        title="Activity"
        sub="Every peso that moves in or out of your wallet — top-ups, robot purchases, daily output, withdrawals, commissions and perks."
        actions={
          <>
            <span className={`${CHIP_BASE} ${CHIP_TONES.violet}`}><Icon name="wallet" size={12} /> {peso(data.balance || 0)}</span>
            <button type="button" className={`${BTN_BASE} ${BTN_GHOST} ${BTN_SM}`} onClick={() => reload({ silent: true })} disabled={loading}>
              {loading ? <Spinner label="" small /> : <Icon name="refresh" size={15} />} Refresh
            </button>
          </>
        }
      />

      <div className="grid grid-cols-4 gap-[10px] mb-[16px] max-[860px]:grid-cols-2">
        {summary.map((s, i) => (
          <div key={s.label} className="flex items-center gap-[10px] p-[12px_13px] rounded-[18px] bg-surface border border-[color:color-mix(in_srgb,var(--ap-ink)_7%,transparent)] shadow-[var(--ap-shadow-sm)] min-w-0 [animation:ap-card-in_.45s_cubic-bezier(.16,1,.3,1)_both_calc(var(--i,0)*55ms)] [transition:transform_.2s_ease,box-shadow_.2s_ease] hover:[transform:translateY(-2px)] hover:shadow-[var(--ap-shadow)] max-[520px]:p-[10px] max-[520px]:gap-[8px] [&_small]:block [&_small]:text-[9.5px] [&_small]:font-[760] [&_small]:tracking-[.07em] [&_small]:uppercase [&_small]:text-muted [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis [&_b]:block [&_b]:text-[16px] [&_b]:font-[790] [&_b]:tracking-[-.025em] [&_b]:mt-[1px] [&_b]:tabular-nums [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis max-[520px]:[&_b]:text-[14px]" style={{ '--i': i }}>
            <span className={`w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none ${STAT_IC_TONES[s.tone] || STAT_IC_TONES.violet}`}><Icon name={s.icon} size={18} /></span>
            <span style={{ minWidth: 0 }}>
              <small>{s.label}</small>
              <b><AnimatedNumber value={s.value} format={s.fmt} duration={680 + i * 70} /></b>
            </span>
          </div>
        ))}
      </div>

      {items.length ? (
        <div className="relative overflow-hidden p-[14px_16px] rounded-[22px] mb-[16px] text-[#F8F3EE] [background:radial-gradient(100%_140%_at_92%_0%,rgba(214,160,133,.42),transparent_55%),linear-gradient(135deg,#422B1E,#2C1D14)] shadow-[0_20px_40px_-26px_rgba(43,28,19,.7)]" aria-label={q ? `Amounts for entries matching ${q}` : 'Recent wallet movement'}>
          <div className="flex items-center justify-between gap-[10px] mb-[8px] [&_b]:text-[12.5px] [&_b]:font-[720] [&_small]:text-[10px] [&_small]:text-[#EABAA8]">
            <b>{cat === 'all' ? 'Recent wallet movement' : `${cats.find((c) => c.id === cat)?.label || cat} movement`}</b>
            <small>Last {chartItems.length} {chartItems.length === 1 ? 'entry' : 'entries'}{q ? ` · “${q}”` : ''}</small>
          </div>
          <div className="flex items-end gap-[6px] h-[58px] [&_i]:flex-1 [&_i]:min-w-[5px] [&_i]:rounded-[5px_5px_3px_3px] [&_i]:[background:linear-gradient(180deg,#E6AB96,#CF8F6F)] [&_i]:opacity-[.88] [&_i]:[transform-origin:bottom] [&_i]:[animation:ap-bar-grow_.6s_cubic-bezier(.16,1,.3,1)_both_calc(var(--i,0)*45ms)]" aria-hidden="true">
            {chartItems.map((tx, i) => {
              const amt = Number(tx.amount) || 0;
              const h = Math.max(8, Math.round((Math.abs(amt) / chartMax) * 100));
              return <i key={tx.id || `${tx.created_at}-${i}`} className={amt < 0 ? '[background:linear-gradient(180deg,#FF9AB0,#DB4A68)]! opacity-[.8]!' : ''} style={{ height: `${h}%`, '--i': i }} title={`${amt >= 0 ? '+' : '−'}${peso(Math.abs(amt))}`} />;
            })}
          </div>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-[10px] flex-wrap mb-[14px]">
        <div className="relative inline-flex items-center gap-[3px] p-[4px] rounded-[13px] bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Activity category">
          {cats.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={segBtnCls(cat === c.id)} onClick={() => setCat(c.id)}>
              {c.label}{counts[c.id] != null ? <span className="text-[10.5px] font-[750] p-[1px_6px] rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)]">{counts[c.id]}</span> : null}
            </button>
          ))}
        </div>
        <div className="relative flex items-center gap-[8px] h-[42px] px-[12px] rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_82%,transparent)] flex-[1_1_220px] max-w-[340px] min-w-[180px] focus-within:border-[color:color-mix(in_srgb,var(--ap-violet)_55%,transparent)] focus-within:shadow-[0_0_0_4px_var(--ap-violet-soft)]">
          <Icon name="search" size={17} className="text-muted flex-none" />
          <input type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search notes or reference…" aria-label="Search activity" className="flex-1 min-w-0 border-0 outline-0 bg-transparent text-ink text-[13px] h-full placeholder:text-dim" />
          {input ? <button type="button" aria-label="Clear search" onClick={() => setInput('')} className="border-0 bg-transparent text-muted cursor-pointer grid place-items-center p-[3px] rounded-[7px] hover:text-ink hover:bg-[color-mix(in_srgb,var(--ap-ink)_7%,transparent)]"><Icon name="close" size={15} /></button> : null}
        </div>
      </div>

      <div className={`${CARD} ${PAD}`}>
        <div className={CARD_H}>
          <h3><Icon name="list" size={17} /> {cats.find((c) => c.id === cat)?.label || 'All'} activity</h3>
          <small>{data.total} {data.total === 1 ? 'entry' : 'entries'}{q ? ` matching “${q}”` : ''}</small>
        </div>
        {error ? <ErrorBox message={error} onRetry={reload} /> : null}
        {items.length ? (
          <div className="flex flex-col">
            {items.map((tx, i) => {
              const meta = TX_META[tx.kind] || { label: tx.kind, icon: '•', tone: 'slate' };
              const pos = Number(tx.amount) >= 0;
              return (
                <div key={tx.id || `${tx.created_at}-${tx.amount}`} className={`${ROW} [animation:ap-row-in_.42s_cubic-bezier(.16,1,.3,1)_both_calc(var(--i,0)*28ms)]`} style={{ '--i': Math.min(i, 16) }}>
                  <span className={`${ROW_IC_BASE} text-[15px] font-[750] ${ROW_IC_TONES[meta.tone] || ROW_IC_TONES.slate}`}>{meta.icon}</span>
                  <span className={ROW_TX}>
                    <b>{tx.note || meta.label}</b>
                    <small>
                      {meta.label} · {fmtDateTime(tx.created_at)}{tx.ref ? <> · <span className={MONO}>{String(tx.ref).slice(0, 24)}</span></> : null}
                    </small>
                  </span>
                  <span className={ROW_AMT}>
                    <b className={pos ? 'text-[color:var(--ap-green)]' : 'text-[color:var(--ap-red)]'}>{pos ? '+' : '−'}{peso(Math.abs(tx.amount))}</b>
                    {tx.balance_after != null ? <small>Bal. {peso(tx.balance_after)}</small> : null}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={q ? 'search' : 'activity'}
            title={q ? 'No matching activity' : 'Nothing here yet'}
            text={q ? 'Try a different keyword or clear the search to see all entries.' : 'Once money moves in or out of your wallet, it will be listed here.'}
          >
            {q ? <button type="button" className={`${BTN_BASE} ${BTN_SOFT} ${BTN_SM}`} onClick={() => setInput('')}>Clear search</button> : <Link href="/app/topup" className={`${BTN_BASE} ${BTN_PRIMARY} ${BTN_SM}`}>Top up wallet</Link>}
          </EmptyState>
        )}
      </div>

      <p className={`${MINI_NOTE} mt-[12px]`} style={{ marginTop: 12 }}>
        Tip: filter by <Link href="/app/activity?cat=output" className={LINK}>Output</Link> to see daily robot payouts, or <Link href="/app/activity?cat=perks" className={LINK}>Perks</Link> for check-ins, capsules and gift codes.
      </p>
    </div>
  );
}

function ActivityClient() {
  const sp = useSearchParams();
  const isMobile = useIsMobile();
  if (isMobile) {
    return <ActivityMobile initialCat={sp.get('cat') || 'all'} initialSeries={sp.get('series') || 'all'} />;
  }
  return <ActivityDesktop />;
}

export default function ActivityPage() {
  const isMobile = useIsMobile();
  return (
    <Suspense fallback={<EmotradexLoader />}>
      <ActivityClient />
    </Suspense>
  );
}
