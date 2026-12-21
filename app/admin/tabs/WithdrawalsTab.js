'use client';

import { useMemo, useState } from 'react';
import Icon from '../../../components/icons.js';
import { Spinner, Segmented, EmptyState, Modal } from '../../../components/ui.js';
import { peso, fmtDateTime, timeAgo, statusMeta } from '../../../lib/format.js';
import { cn } from '../../../lib/utils.js';

const CH_LABEL = { gcash: 'GCash', maya: 'Maya', gotyme: 'GoTyme', bank: 'Bank' };
const DECISION_UI = {
  approve: { title: 'Approve & mark paid', cta: 'Approve withdrawal', icon: 'check', tone: 'primary', success: 'Withdrawal approved and marked paid' },
  processing: { title: 'Mark as processing', cta: 'Mark processing', icon: 'clock', tone: 'soft', success: 'Withdrawal marked as processing' },
  reject: { title: 'Decline withdrawal', cta: 'Decline & refund wallet', icon: 'close', tone: 'danger', success: 'Withdrawal declined and amount returned' },
};

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_PRIMARY = 'border-transparent text-[#1A110B] dark:text-[#150D09] bg-[image:var(--ap-grad)] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:-translate-y-px hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';
const BTN_GHOST = 'border-line bg-transparent text-ink hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]';
const BTN_DANGER = 'border-[color-mix(in_srgb,var(--ap-red)_20%,transparent)] bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] hover:-translate-y-px';
const BTN_DANGER_SOLID = 'border-transparent text-white bg-[linear-gradient(135deg,#E87070,#E05B5B)] hover:-translate-y-px';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';
const BTN_ROW_SM = 'h-[30px] px-[10px] text-[11.5px] gap-[5px]';

const CHIP = 'inline-flex items-center gap-[5px] h-6 px-[9px] rounded-full text-[11px] font-bold tracking-[.01em] whitespace-nowrap bg-[var(--ap-slate-soft)] text-muted border border-transparent';
const CHIP_TONE = {
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  mint: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  warn: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  bad: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  rose: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]',
  pink: 'bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]',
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
const ROW_ACTS = 'flex items-center gap-[5px] flex-wrap';

const ROW = 'flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 last:border-b-0 last:pb-[2px] first:pt-[2px] group';
const ROW_IC = 'w-[38px] h-[38px] rounded-xl grid place-items-center flex-none text-[16px] bg-[var(--ap-slate-soft)] text-muted [transition:transform_.18s_ease] group-hover:-translate-y-px group-hover:scale-[1.04]';
const ROW_IC_TONE = {
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
};
const ROW_TX = 'flex-1 min-w-0 flex flex-col gap-[2px]';
const ROW_TX_B = 'text-[13px] font-[650] whitespace-nowrap overflow-hidden text-ellipsis';
const ROW_TX_SMALL = 'text-[11.5px] text-muted whitespace-nowrap overflow-hidden text-ellipsis';

const FORM_STACK = 'flex flex-col gap-[14px]';
const FIELD = 'flex flex-col gap-[6px] min-w-0';
const LABEL = 'flex items-center justify-between gap-2 text-[12px] font-bold text-muted tracking-[.01em]';
const TEXTAREA = 'w-full min-h-[96px] px-[14px] py-3 rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] leading-[1.5] resize-y outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-[color:var(--dim,#B78E80)] placeholder:font-[450] focus:border-[var(--ap-violet)] focus:[box-shadow:0_0_0_3px_var(--ap-violet-soft)] focus:outline-none';
const BANNER = 'flex items-start gap-[10px] px-[14px] py-3 rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border border-transparent [animation:ap-fade-in_.25s_ease_both]';
const BANNER_BAD = 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]';
const BANNER_WARN = 'bg-[var(--ap-gold-soft)] text-[color:color-mix(in_srgb,var(--ap-gold)_78%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-gold)_25%,transparent)]';
const BANNER_INFO = 'bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]';
const BANNER_SVG = 'flex-none mt-px';

export default function WithdrawalsTab({ data, act, notify }) {
  const [tab, setTab] = useState('pending');
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null); // { wd, decision }
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const all = data.withdrawals || [];
  const counts = useMemo(() => ({
    pending: all.filter((w) => w.status === 'pending' || w.status === 'processing').length,
    all: all.length,
    paid: all.filter((w) => w.status === 'paid').length,
    rejected: all.filter((w) => w.status === 'rejected' || w.status === 'failed').length,
  }), [all]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((w) => {
      if (tab === 'pending' && !(w.status === 'pending' || w.status === 'processing')) return false;
      if (tab === 'paid' && w.status !== 'paid') return false;
      if (tab === 'rejected' && !(w.status === 'rejected' || w.status === 'failed')) return false;
      if (!needle) return true;
      return `${w.username} ${w.full_name || ''} ${w.bank || ''} ${w.channel} ${w.account_number} ${w.account_name}`.toLowerCase().includes(needle);
    });
  }, [all, tab, q]);

  const totals = useMemo(() => {
    const pending = all.filter((w) => w.status === 'pending' || w.status === 'processing');
    return {
      pendingAmt: pending.reduce((s, w) => s + w.amount, 0),
      paidAmt: all.filter((w) => w.status === 'paid').reduce((s, w) => s + w.net, 0),
    };
  }, [all]);

  function openDecision(wd, decision) {
    setModal({ wd, decision });
    setNote(wd.admin_note || '');
    setFormError('');
  }

  async function confirmDecision(e) {
    e.preventDefault();
    if (busy || !modal) return;
    setFormError('');
    setBusy(true);
    try {
      const ui = DECISION_UI[modal.decision];
      await act({ action: 'withdrawal.process', id: modal.wd.id, decision: modal.decision, note: note.trim() }, ui.success);
      setModal(null);
    } catch (err) {
      setFormError(err.message || 'Could not update withdrawal.');
    } finally {
      setBusy(false);
    }
  }

  const decisionTone = modal ? DECISION_UI[modal.decision].tone : 'primary';

  return (
    <div className="flex flex-col">
      <div className={HEAD}>
        <div className="min-w-0">
          <span className={EYEBROW}><Icon name="withdraw" size={13} /> Manage</span>
          <h1 className="text-[clamp(25px,2.8vw,33px)] leading-[1.1] font-[760] tracking-[-.035em] mt-2 mb-[6px]">Withdrawals</h1>
          <p className={SUB}>Review payout requests, mark them processing, approve them as paid, or decline and refund the member’s wallet. Declining returns the full amount automatically.</p>
        </div>
        <div className={HEAD_ACTS}>
          <span className={cn(CHIP, CHIP_TONE.ok)}>Paid out {peso(totals.paidAmt)}</span>
          {counts.pending > 0 ? <span className={cn(CHIP, CHIP_TONE.warn)}>Pending {peso(totals.pendingAmt)}</span> : null}
        </div>
      </div>

      <div className={TOOLS}>
        <Segmented
          ariaLabel="Filter withdrawals" value={tab} onChange={setTab}
          options={[
            { id: 'pending', label: 'Needs review', count: counts.pending },
            { id: 'all', label: 'All', count: counts.all },
            { id: 'paid', label: 'Paid', count: counts.paid },
            { id: 'rejected', label: 'Declined', count: counts.rejected },
          ]}
        />
        <div className={SEARCH}>
          <Icon name="search" size={17} className="text-muted flex-none" />
          <input type="search" className={SEARCH_INPUT} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search member, wallet, account…" aria-label="Search withdrawals" />
          {q ? <button type="button" className={SEARCH_BTN} aria-label="Clear search" onClick={() => setQ('')}><Icon name="close" size={15} /></button> : null}
        </div>
      </div>

      <div className={TABLE_WRAP}>
        <table className={TABLE}>
          <thead>
            <tr><th>#</th><th>Member</th><th className={CELL_R}>Amount</th><th className={CELL_R}>Net</th><th>Destination</th><th>Status</th><th>Requested</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map((w) => {
              const st = statusMeta(w.status);
              const pending = w.status === 'pending' || w.status === 'processing';
              return (
                <tr key={w.id}>
                  <td className={CELL_MUTED}>#{w.id}</td>
                  <td>
                    <div className={CELL_STRONG}>{w.full_name || '—'}</div>
                    <div className={CELL_MUTED}>{w.username}</div>
                  </td>
                  <td className={cn(CELL_R, CELL_STRONG)}>{peso(w.amount)}</td>
                  <td className={CELL_R}>{peso(w.net)}{w.fee > 0 ? <div className={CELL_MUTED}>fee {peso(w.fee)}</div> : null}</td>
                  <td>
                    <div className={CELL_STRONG}>{w.bank || CH_LABEL[w.channel] || w.channel}</div>
                    <div className={cn(CELL_MUTED, MONO)}>{w.account_number}</div>
                    <div className={CELL_MUTED}>{w.account_name}</div>
                  </td>
                  <td>
                    <span className={cn(CHIP, CHIP_TABLE, CHIP_TONE[st.tone] || CHIP_TONE.slate, CHIP_DOT)}>{st.label}</span>
                    {w.admin_note ? <div className={CELL_MUTED} style={{ marginTop: 3, maxWidth: 170 }}>{w.admin_note}</div> : null}
                  </td>
                  <td className={CELL_MUTED}>{fmtDateTime(w.created_at)}<div>{timeAgo(w.created_at)}</div></td>
                  <td>
                    {pending ? (
                      <div className={ROW_ACTS}>
                        {w.status === 'pending' ? <button type="button" className={cn(BTN_BASE, BTN_GHOST, BTN_ROW_SM)} onClick={() => openDecision(w, 'processing')}><Icon name="clock" size={13} /> Processing</button> : null}
                        <button type="button" className={cn(BTN_BASE, BTN_PRIMARY, BTN_ROW_SM)} onClick={() => openDecision(w, 'approve')}><Icon name="check" size={13} /> Approve</button>
                        <button type="button" className={cn(BTN_BASE, BTN_DANGER, BTN_ROW_SM)} onClick={() => openDecision(w, 'reject')}><Icon name="close" size={13} /> Decline</button>
                      </div>
                    ) : (
                      <span className={CELL_MUTED}>{w.settled_at ? fmtDateTime(w.settled_at) : '—'}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!filtered.length ? (
          <EmptyState
            icon={tab === 'pending' ? 'check' : 'withdraw'}
            title={tab === 'pending' ? 'No withdrawals need review' : 'No withdrawals found'}
            text={tab === 'pending' ? 'Every payout request has been handled. New requests will show up here.' : q ? 'No requests match your search.' : 'No withdrawal requests with this status yet.'}
          >
            {q || tab !== 'pending' ? <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM, 'mt-2')} onClick={() => { setQ(''); setTab(tab === 'pending' ? 'pending' : 'all'); }}>Clear filters</button> : null}
          </EmptyState>
        ) : null}
      </div>
      <p className="text-[11px] leading-[1.5] text-muted" style={{ marginTop: 10 }}>Showing {filtered.length} of {all.length} requests (latest 500). Approved payouts are marked paid immediately; declined payouts refund the wallet and notify the member.</p>

      <Modal
        open={!!modal}
        onClose={() => { if (!busy) setModal(null); }}
        title={modal ? DECISION_UI[modal.decision].title : ''}
        sub={modal ? `Request #${modal.wd.id} · ${modal.wd.full_name || modal.wd.username} · ${peso(modal.wd.amount)}` : ''}
      >
        {modal ? (
          <form onSubmit={confirmDecision} className={FORM_STACK} noValidate>
            <div className="flex flex-col">
              <div className={ROW}><span className={cn(ROW_IC, ROW_IC_TONE.sky)}><Icon name="bank" size={17} /></span><span className={ROW_TX}><b className={ROW_TX_B}>{modal.wd.bank || CH_LABEL[modal.wd.channel] || modal.wd.channel}</b><small className={ROW_TX_SMALL}>{modal.wd.account_name}</small></span><span className={cn(MONO, 'text-[12px] tabular-nums')} style={{ fontSize: 12 }}>{modal.wd.account_number}</span></div>
              <div className={ROW}><span className={cn(ROW_IC, ROW_IC_TONE.gold)}><Icon name="cash" size={17} /></span><span className={ROW_TX}><b className={ROW_TX_B}>Member receives {peso(modal.wd.net)}</b><small className={ROW_TX_SMALL}>Fee {peso(modal.wd.fee)} · requested {fmtDateTime(modal.wd.created_at)}</small></span></div>
            </div>
            {modal.decision === 'reject' ? (
              <div className={cn(BANNER, BANNER_WARN)}><Icon name="refresh" size={17} className={BANNER_SVG} /><span>Declining returns <b>{peso(modal.wd.amount)}</b> to the member’s wallet immediately. The note below is shown to the member.</span></div>
            ) : modal.decision === 'approve' ? (
              <div className={cn(BANNER, BANNER_INFO)}><Icon name="info" size={17} className={BANNER_SVG} /><span>Confirm you’ve sent <b>{peso(modal.wd.net)}</b> to the destination above. Marking it paid notifies the member.</span></div>
            ) : (
              <div className={cn(BANNER, BANNER_INFO)}><Icon name="clock" size={17} className={BANNER_SVG} /><span>Use this while the payout is being processed. You can approve or decline it afterwards.</span></div>
            )}
            <div className={FIELD}>
              <label className={LABEL} htmlFor="wd-note">Note to member {modal.decision === 'approve' ? '(optional)' : modal.decision === 'reject' ? '(recommended)' : '(optional)'}</label>
              <textarea id="wd-note" className={TEXTAREA} rows={3} maxLength={200} value={note} onChange={(e) => { setNote(e.target.value); setFormError(''); }} placeholder={modal.decision === 'reject' ? 'e.g. Incorrect account number — please update your payout wallet.' : 'Optional note shown in the member’s withdrawal details.'} />
            </div>
            {formError ? <div className={cn(BANNER, BANNER_BAD)}><Icon name="warning" size={17} className={BANNER_SVG} /><span>{formError}</span></div> : null}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className={cn(BTN_BASE, BTN_GHOST)} onClick={() => setModal(null)} disabled={busy}>Cancel</button>
              <button type="submit" className={cn(BTN_BASE, decisionTone === 'primary' ? BTN_PRIMARY : decisionTone === 'danger' ? BTN_DANGER_SOLID : BTN_SOFT)} disabled={busy}>
                {busy ? <Spinner label="Saving…" small /> : <><Icon name={DECISION_UI[modal.decision].icon} size={16} /> {DECISION_UI[modal.decision].cta}</>}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
