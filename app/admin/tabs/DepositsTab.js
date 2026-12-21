'use client';

import { useMemo, useState } from 'react';
import Icon from '../../../components/icons.js';
import { Spinner, Segmented, EmptyState } from '../../../components/ui.js';
import { peso, fmtDateTime, timeAgo } from '../../../lib/format.js';
import { cn } from '../../../lib/utils.js';

const STATUS_TONE = { pending: 'warn', credited: 'ok', failed: 'bad' };
const CH_LABEL = { gcash: 'GCash', qrph: 'QR Ph', maya: 'Maya', gotyme: 'GoTyme' };

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_PRIMARY = 'border-transparent text-[#1A110B] dark:text-[#150D09] bg-[image:var(--ap-grad)] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:-translate-y-px hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';

const CHIP = 'inline-flex items-center gap-[5px] h-6 px-[9px] rounded-full text-[11px] font-bold tracking-[.01em] whitespace-nowrap bg-[var(--ap-slate-soft)] text-muted border border-transparent';
const CHIP_TONE = {
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  warn: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  bad: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]',
  slate: '',
};
const CHIP_DOT = "before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current";
const CHIP_TABLE = 'h-[22px] text-[10.5px]';

const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const HEAD = 'flex items-end justify-between gap-[14px] flex-wrap mb-[18px] [@media(max-width:720px)]:items-start';
const HEAD_ACTS = 'flex items-center gap-[6px] flex-wrap [@media(max-width:720px)]:w-full';
const TOOLS = 'flex items-center justify-between gap-[10px] flex-wrap mb-[14px]';

const SEARCH = 'relative flex items-center gap-2 h-[42px] px-3 rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_82%,transparent)] flex-[0_1_330px] max-w-[330px] min-w-[180px] focus-within:border-[color-mix(in_srgb,var(--ap-violet)_55%,transparent)] focus-within:[box-shadow:0_0_0_4px_var(--ap-violet-soft)] [@media(max-width:720px)]:flex-[1_1_100%] [@media(max-width:720px)]:max-w-none';
const SEARCH_INPUT = 'flex-1 min-w-0 border-0 outline-none bg-transparent text-ink text-[13px] h-full placeholder:text-[color:var(--dim,#B78E80)] focus:outline-none';
const SEARCH_BTN = 'border-0 bg-transparent text-muted cursor-pointer grid place-items-center p-[3px] rounded-[7px] hover:text-ink hover:bg-[color-mix(in_srgb,var(--ap-ink)_7%,transparent)]';

const TABLE_WRAP = 'overflow-x-auto rounded-2xl border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_76%,transparent)]';
const TABLE = 'w-full border-collapse text-[12px] min-w-[780px] [&_th]:text-left [&_th]:px-3 [&_th]:py-[10px] [&_th]:text-[10px] [&_th]:font-[750] [&_th]:uppercase [&_th]:tracking-[.06em] [&_th]:text-[color:var(--dim,#AF8170)] [&_th]:bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] [&_th]:whitespace-nowrap [&_th]:border-b [&_th]:border-line [&_td]:px-3 [&_td]:py-[11px] [&_td]:border-b [&_td]:border-[color-mix(in_srgb,var(--ap-border)_68%,transparent)] [&_td]:align-top [&_tr:last-child_td]:border-b-0 [&_tbody_tr:hover_td]:bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,transparent)]';
const CELL_R = 'text-right';
const CELL_STRONG = 'font-bold text-ink';
const CELL_MUTED = 'text-muted text-[11.5px]';
const MONO = '[font-family:var(--font-mono),Geist_Mono,ui-monospace,SFMono-Regular,Menlo,monospace]';

export default function DepositsTab({ data, act, notify }) {
  const [status, setStatus] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [q, setQ] = useState('');

  const all = data.deposits || [];
  const counts = useMemo(() => ({
    all: all.length,
    pending: all.filter((d) => d.status === 'pending').length,
    credited: all.filter((d) => d.status === 'credited').length,
    failed: all.filter((d) => d.status === 'failed').length,
  }), [all]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((d) => {
      if (status !== 'all' && d.status !== status) return false;
      if (!needle) return true;
      return `${d.order_id} ${d.username} ${d.full_name || ''} ${d.channel} ${d.robot_kind || ''}`.toLowerCase().includes(needle);
    });
  }, [all, status, q]);

  const totals = useMemo(() => ({
    credited: all.filter((d) => d.status === 'credited').reduce((s, d) => s + (d.paid_amount ?? d.amount), 0),
    pending: all.filter((d) => d.status === 'pending').reduce((s, d) => s + d.amount, 0),
  }), [all]);

  async function credit(d) {
    if (busyId) return;
    setBusyId(d.id);
    try {
      const res = await act({ action: 'deposit.credit', orderId: d.order_id }, `Deposit ${d.order_id} credited`);
      if (res?.result?.purchaseError) notify(`Wallet credited, robot hire failed: ${res.result.purchaseError}`, 'error');
    } catch (err) {
      notify(err.message || 'Could not credit deposit.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col">
      <div className={HEAD}>
        <div className="min-w-0">
          <span className={EYEBROW}><Icon name="topup" size={13} /> Manage</span>
          <h1 className="text-[clamp(25px,2.8vw,33px)] leading-[1.1] font-[760] tracking-[-.035em] mt-2 mb-[6px]">Deposits</h1>
          <p className={SUB}>Every wallet top-up order. Pending orders can be credited manually; credited orders add the amount to the member’s wallet. Robots are activated separately from the wallet balance.</p>
        </div>
        <div className={HEAD_ACTS}>
          <span className={cn(CHIP, CHIP_TONE.ok)}>Credited {peso(totals.credited)}</span>
          {counts.pending > 0 ? <span className={cn(CHIP, CHIP_TONE.warn)}>Pending {peso(totals.pending)}</span> : null}
        </div>
      </div>

      <div className={TOOLS}>
        <Segmented
          ariaLabel="Filter deposits" value={status} onChange={setStatus}
          options={[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'pending', label: 'Pending', count: counts.pending },
            { id: 'credited', label: 'Credited', count: counts.credited },
            { id: 'failed', label: 'Cancelled', count: counts.failed },
          ]}
        />
        <div className={SEARCH}>
          <Icon name="search" size={17} className="text-muted flex-none" />
          <input type="search" className={SEARCH_INPUT} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order, member, channel…" aria-label="Search deposits" />
          {q ? <button type="button" className={SEARCH_BTN} aria-label="Clear search" onClick={() => setQ('')}><Icon name="close" size={15} /></button> : null}
        </div>
      </div>

      <div className={TABLE_WRAP}>
        <table className={TABLE}>
          <thead>
            <tr><th>Order</th><th>Member</th><th className={CELL_R}>Amount</th><th>Channel</th><th>For</th><th>Status</th><th>Created</th><th>Action</th></tr>
          </thead>
          <tbody>
            {filtered.map((d) => (
              <tr key={d.id}>
                <td>
                  <div className={cn(MONO, CELL_STRONG)} style={{ fontSize: 11.5 }}>{d.order_id}</div>
                  {d.position_id ? <div className={CELL_MUTED}>Robot #{d.position_id}</div> : null}
                </td>
                <td>
                  <div className={CELL_STRONG}>{d.full_name || '—'}</div>
                  <div className={CELL_MUTED}>{d.username}</div>
                </td>
                <td className={cn(CELL_R, CELL_STRONG)}>{peso(d.paid_amount ?? d.amount)}</td>
                <td>{CH_LABEL[d.channel] || d.channel}</td>
                <td>{d.robot_kind || d.plan_id ? <span className={cn(CHIP, CHIP_TABLE, CHIP_TONE.violet)}>{d.robot_kind ? `${d.robot_kind} robot` : d.plan_id}</span> : <span className={cn(CHIP, CHIP_TABLE, CHIP_TONE.slate)}>Wallet top-up</span>}</td>
                <td>
                  <span className={cn(CHIP, CHIP_TABLE, CHIP_TONE[STATUS_TONE[d.status] || 'slate'], CHIP_DOT)}>{d.status === 'credited' ? 'Credited' : d.status === 'failed' ? 'Cancelled' : 'Pending'}</span>
                  {d.processor_message && d.status !== 'credited' ? <div className={CELL_MUTED} style={{ marginTop: 3 }}>{d.processor_message}</div> : null}
                </td>
                <td className={CELL_MUTED}>{fmtDateTime(d.created_at)}<div>{timeAgo(d.created_at)}</div></td>
                <td>
                  {d.status === 'pending' ? (
                    <button type="button" className={cn(BTN_BASE, BTN_PRIMARY, BTN_SM)} onClick={() => credit(d)} disabled={busyId === d.id}>
                      {busyId === d.id ? <Spinner label="" small /> : <Icon name="check" size={14} />} Credit
                    </button>
                  ) : d.status === 'credited' ? (
                    <span className={CELL_MUTED}>{d.settled_at ? fmtDateTime(d.settled_at) : 'Done'}</span>
                  ) : (
                    <span className={CELL_MUTED}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length ? (
          <EmptyState icon="topup" title="No deposits found" text={q ? 'No orders match your search.' : 'No deposits with this status yet.'}>
            <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM, 'mt-2')} onClick={() => { setQ(''); setStatus('all'); }}>Clear filters</button>
          </EmptyState>
        ) : null}
      </div>
      <p className="text-[11px] leading-[1.5] text-muted" style={{ marginTop: 10 }}>Showing {filtered.length} of {all.length} orders (latest 500). Crediting a pending order also hires its robot if the minimum was met.</p>
    </div>
  );
}
