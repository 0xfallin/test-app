'use client';

import Icon from '../../../components/icons.js';
import { peso, compactPeso, fmtDate, fmtDateTime, timeAgo } from '../../../lib/format.js';
import { cn } from '../../../lib/utils.js';

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';
const BTN_PRIMARY = 'border-transparent text-[#1A110B] dark:text-[#150D09] bg-[image:var(--ap-grad)] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:-translate-y-px hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';

const CARD = 'relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] [box-shadow:var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';
const CARD_PAD = 'p-5 [@media(max-width:560px)]:p-4';
const CARD_PAD_LG = 'p-6 [@media(max-width:560px)]:p-4';
const CARD_H = 'flex items-center justify-between gap-[10px] mb-[14px]';
const CARD_H_H3 = 'text-[15.5px] font-[720] tracking-[-.02em] flex items-center gap-[7px] [&_svg]:text-[var(--ap-violet)]';
const CARD_H_SMALL = 'text-[11.5px] text-muted font-[550]';

const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const HEAD = 'flex items-end justify-between gap-[14px] flex-wrap mb-[18px] [@media(max-width:720px)]:items-start';
const HEAD_ACTS = 'flex items-center gap-[6px] flex-wrap [@media(max-width:720px)]:w-full';

const STAT_IC = 'w-[38px] h-[38px] rounded-xl grid place-items-center flex-none bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] [@media(max-width:560px)]:w-[34px] [@media(max-width:560px)]:h-[34px] [@media(max-width:560px)]:rounded-[10px]';
const STAT_IC_TONE = {
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  mint: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]',
  pink: 'bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]',
  rose: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  bad: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  slate: 'bg-[var(--ap-slate-soft)] text-muted',
};

const ROW_IC = 'w-[38px] h-[38px] rounded-xl grid place-items-center flex-none text-[16px] bg-[var(--ap-slate-soft)] text-muted [transition:transform_.18s_ease] group-hover:-translate-y-px group-hover:scale-[1.04]';
const ROW_IC_TONE = {
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]',
  mint: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  rose: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  bad: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  warn: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  pink: 'bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]',
  slate: '',
};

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

const ROW = 'flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 last:border-b-0 last:pb-[2px] first:pt-[2px] group';
const ROW_TX = 'flex-1 min-w-0 flex flex-col gap-[2px]';
const ROW_TX_B = 'text-[13px] font-[650] whitespace-nowrap overflow-hidden text-ellipsis';
const ROW_TX_SMALL = 'text-[11.5px] text-muted whitespace-nowrap overflow-hidden text-ellipsis';
const ROW_AMT = 'text-right flex-none flex flex-col gap-[2px]';
const ROW_AMT_B = 'text-[13.5px] font-[720] tabular-nums';
const ROW_AMT_SMALL = 'text-[10.5px] text-muted';

const EMPTY = 'flex flex-col items-center justify-center text-center gap-[7px] p-[36px_20px]';
const EMPTY_ICO = 'w-14 h-14 rounded-[18px] grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-grad-soft)] mb-1';
const EMPTY_B = 'text-[15px] font-bold';
const EMPTY_P = 'text-[12.5px] text-muted max-w-[360px] leading-[1.55]';

function StatCard({ icon, tone = '', label, value, sub }) {
  return (
    <div className="flex items-center gap-[10px] px-[14px] py-[13px] rounded-[18px] bg-[var(--ap-card-bg)] border border-line [box-shadow:var(--ap-shadow-sm)] min-w-0 [@media(max-width:560px)]:px-[10px] [@media(max-width:560px)]:py-[11px] [@media(max-width:560px)]:gap-2 [@media(max-width:560px)]:rounded-2xl">
      <span className={cn(STAT_IC, STAT_IC_TONE[tone])}><Icon name={icon} size={19} /></span>
      <div className="min-w-0 flex flex-col gap-px">
        <small className="text-[10.5px] font-[650] text-muted whitespace-nowrap overflow-hidden text-ellipsis">{label}</small>
        <b className="text-[18px] font-[760] tracking-[-.025em] tabular-nums whitespace-nowrap overflow-hidden text-ellipsis leading-[1.2] [@media(max-width:560px)]:text-[15.5px]">{value}</b>
        {sub ? <em className="not-italic text-[10.5px] text-muted whitespace-nowrap overflow-hidden text-ellipsis">{sub}</em> : null}
      </div>
    </div>
  );
}

export default function OverviewTab({ data, navigate }) {
  const o = data.overview;
  const series = data.series || [];
  const maxVal = Math.max(1, ...series.map((d) => Math.max(d.deposits, d.withdrawals)));
  const pendingWd = (data.withdrawals || []).filter((w) => w.status === 'pending' || w.status === 'processing').slice(0, 5);
  const pendingDep = (data.deposits || []).filter((d) => d.status === 'pending').slice(0, 5);
  const openSupport = (data.support || []).filter((t) => t.status === 'open').slice(0, 5);
  const recentAudit = (data.audit || []).slice(0, 6);
  const newest = [...(data.members || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

  return (
    <div className="flex flex-col">
      <div className={HEAD}>
        <div className="min-w-0">
          <span className={EYEBROW}><Icon name="grid" size={13} /> Dashboard</span>
          <h1 className="text-[clamp(25px,2.8vw,33px)] leading-[1.1] font-[760] tracking-[-.035em] mt-2 mb-[6px]">Overview</h1>
          <p className={SUB}>Live snapshot of members, cash flow, robots and support across EmotradeX.</p>
        </div>
        <div className={HEAD_ACTS}>
          <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM)} onClick={() => navigate('deposits')}><Icon name="topup" size={15} /> Deposits{o.pending_deposits ? ` · ${o.pending_deposits} pending` : ''}</button>
          <button type="button" className={cn(BTN_BASE, BTN_PRIMARY, BTN_SM)} onClick={() => navigate('withdrawals')}><Icon name="withdraw" size={15} /> Withdrawals{o.pending_withdrawals ? ` · ${o.pending_withdrawals} pending` : ''}</button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4 [@media(max-width:1180px)]:grid-cols-2 [@media(max-width:560px)]:gap-[9px]">
        <StatCard icon="users" label="Members" value={o.members} sub={`${o.total_users} total accounts · +${o.new_today} today`} />
        <StatCard icon="wallet" tone="sky" label="Wallet balances" value={compactPeso(o.total_balance)} sub="Across all accounts" />
        <StatCard icon="topup" tone="mint" label="Total deposits" value={compactPeso(o.total_deposits)} sub={`${peso(o.today_deposits, { decimals: 0 })} today`} />
        <StatCard icon="withdraw" tone="gold" label="Total withdrawn" value={compactPeso(o.total_withdrawn)} sub={`${peso(o.today_withdrawals, { decimals: 0 })} today`} />
        <StatCard icon="clock" tone={o.pending_withdrawals ? 'gold' : ''} label="Pending withdrawals" value={o.pending_withdrawals} sub="Awaiting review" />
        <StatCard icon="cash" tone={o.pending_deposits ? 'gold' : ''} label="Pending deposits" value={o.pending_deposits} sub="Unpaid checkouts" />
        <StatCard icon="bot" tone="violet" label="Active robots" value={o.active_positions} sub={`${o.total_positions} hired · ${o.today_hires} today`} />
        <StatCard icon="support" tone={o.support_unread ? 'pink' : 'mint'} label="Support" value={o.support_open} sub={`${o.support_unread} unread message${o.support_unread === 1 ? '' : 's'}`} />
      </div>

      <div className="grid grid-cols-2 gap-4 items-start [@media(max-width:1180px)]:grid-cols-1">
        <div className={cn(CARD, CARD_PAD_LG)}>
          <div className={CARD_H}><h3 className={CARD_H_H3}><Icon name="chart" size={17} /> Cash flow · last 14 days</h3><small className={CARD_H_SMALL}>Deposits vs withdrawals</small></div>
          <div className="flex items-center gap-3 text-[11.5px] text-muted mb-2 [@media(max-width:560px)]:mb-1">
            <span className="inline-flex items-center gap-[5px]"><i className="block w-[9px] h-[9px] rounded-[3px] bg-[linear-gradient(180deg,#DB8363,#D36942)]" /> Deposits</span>
            <span className="inline-flex items-center gap-[5px]"><i className="block w-[9px] h-[9px] rounded-[3px] bg-[linear-gradient(180deg,#F2CE8E,#E6A23C)]" /> Withdrawals</span>
          </div>
          <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[5px] items-end h-[170px] pt-2 [@media(max-width:720px)]:h-[140px] [@media(max-width:720px)]:gap-[3px]" role="img" aria-label="Daily deposits and withdrawals for the last 14 days">
            {series.map((d, i) => {
              const dh = Math.max(2, Math.round((d.deposits / maxVal) * 100));
              const wh = Math.max(2, Math.round((d.withdrawals / maxVal) * 100));
              return (
                <div key={d.day} className="flex flex-col items-center justify-end gap-[5px] h-full min-w-0" title={`${d.day}: deposits ${peso(d.deposits)}, withdrawals ${peso(d.withdrawals)}`}>
                  <div className="flex-1 w-full flex items-end justify-center gap-[3px] min-h-0">
                    <span className="block w-[42%] max-w-3 min-h-[3px] rounded-[6px_6px_3px_3px] transition-[height_.4s_ease] bg-[linear-gradient(180deg,#DB8363,#D36942)]" style={{ height: `${dh}%` }} />
                    <span className="block w-[42%] max-w-3 min-h-[3px] rounded-[6px_6px_3px_3px] transition-[height_.4s_ease] bg-[linear-gradient(180deg,#F2CE8E,#E6A23C)]" style={{ height: `${wh}%` }} />
                  </div>
                  <small className="text-[9.5px] font-[650] text-muted whitespace-nowrap min-h-3">{i % 2 === 1 || i === series.length - 1 ? d.day.slice(5).replace('-', '/') : ''}</small>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-3 gap-[10px] mt-[14px] pt-3 border-t border-dashed border-line [@media(max-width:720px)]:grid-cols-1">
            <div><small className="block text-[10.5px] text-muted mb-[2px]">Total invested in robots</small><b className="text-[14px] font-[730] tracking-[-.015em] tabular-nums">{peso(o.total_invested)}</b></div>
            <div><small className="block text-[10.5px] text-muted mb-[2px]">Total robot output paid</small><b className="text-[14px] font-[730] tracking-[-.015em] tabular-nums">{peso(o.total_earnings)}</b></div>
            <div><small className="block text-[10.5px] text-muted mb-[2px]">Paid out net</small><b className="text-[14px] font-[730] tracking-[-.015em] tabular-nums">{peso(o.total_withdrawn_net)}</b></div>
          </div>
        </div>

        <div className={cn(CARD, CARD_PAD_LG)}>
          <div className={CARD_H}>
            <h3 className={CARD_H_H3}><Icon name="clock" size={17} /> Needs attention</h3>
            <small className={CARD_H_SMALL}>{pendingWd.length + pendingDep.length + openSupport.length} item{pendingWd.length + pendingDep.length + openSupport.length === 1 ? '' : 's'}</small>
          </div>
          {pendingWd.length ? (
            <div className="flex flex-col mb-[10px] last:mb-0">
              <span className="px-[2px] pt-1 pb-[5px] text-[10px] font-[750] uppercase tracking-[.07em] text-[color:var(--dim,#AF8170)]">Withdrawals awaiting review</span>
              {pendingWd.map((w) => (
                <button key={w.id} type="button" className="flex items-center gap-[9px] w-full px-2 py-[9px] border-0 rounded-[13px] bg-transparent text-ink cursor-pointer text-left transition-[background_.15s] hover:bg-[color-mix(in_srgb,var(--ap-ink)_4.5%,transparent)]" onClick={() => navigate('withdrawals')}>
                  <span className={cn(ROW_IC, ROW_IC_TONE.gold)}><Icon name="withdraw" size={16} /></span>
                  <span className={ROW_TX}><b className={ROW_TX_B}>{w.full_name || w.username} · {peso(w.amount)}</b><small className={ROW_TX_SMALL}>{w.bank || w.channel} · {timeAgo(w.created_at)}</small></span>
                  <Icon name="chevronRight" size={15} className="text-muted flex-none" />
                </button>
              ))}
            </div>
          ) : null}
          {pendingDep.length ? (
            <div className="flex flex-col mb-[10px] last:mb-0">
              <span className="px-[2px] pt-1 pb-[5px] text-[10px] font-[750] uppercase tracking-[.07em] text-[color:var(--dim,#AF8170)]">Unpaid top-up checkouts</span>
              {pendingDep.map((d) => (
                <button key={d.id} type="button" className="flex items-center gap-[9px] w-full px-2 py-[9px] border-0 rounded-[13px] bg-transparent text-ink cursor-pointer text-left transition-[background_.15s] hover:bg-[color-mix(in_srgb,var(--ap-ink)_4.5%,transparent)]" onClick={() => navigate('deposits')}>
                  <span className={cn(ROW_IC, ROW_IC_TONE.sky)}><Icon name="topup" size={16} /></span>
                  <span className={ROW_TX}><b className={ROW_TX_B}>{d.full_name || d.username} · {peso(d.amount)}</b><small className={ROW_TX_SMALL}>{d.channel} · {d.robot_kind ? `${d.robot_kind} robot` : 'wallet top-up'} · {timeAgo(d.created_at)}</small></span>
                  <Icon name="chevronRight" size={15} className="text-muted flex-none" />
                </button>
              ))}
            </div>
          ) : null}
          {openSupport.length ? (
            <div className="flex flex-col mb-[10px] last:mb-0">
              <span className="px-[2px] pt-1 pb-[5px] text-[10px] font-[750] uppercase tracking-[.07em] text-[color:var(--dim,#AF8170)]">Open support threads</span>
              {openSupport.map((t) => (
                <button key={t.id} type="button" className="flex items-center gap-[9px] w-full px-2 py-[9px] border-0 rounded-[13px] bg-transparent text-ink cursor-pointer text-left transition-[background_.15s] hover:bg-[color-mix(in_srgb,var(--ap-ink)_4.5%,transparent)]" onClick={() => navigate('support')}>
                  <span className={cn(ROW_IC, ROW_IC_TONE[t.admin_unread ? 'pink' : 'violet'])}><Icon name="support" size={16} /></span>
                  <span className={ROW_TX}><b className={ROW_TX_B}>{t.full_name || t.username}</b><small className={ROW_TX_SMALL}>{t.messages?.length || 0} messages · {timeAgo(t.last_message_at)}</small></span>
                  {t.admin_unread ? <span className={cn(CHIP, CHIP_TONE.bad)} style={{ height: 20, fontSize: 10 }}>{t.admin_unread} new</span> : <Icon name="chevronRight" size={15} className="text-muted flex-none" />}
                </button>
              ))}
            </div>
          ) : null}
          {!pendingWd.length && !pendingDep.length && !openSupport.length ? (
            <div className={EMPTY} style={{ padding: '26px 12px' }}>
              <span className={EMPTY_ICO} style={{ color: 'var(--ap-green)', background: 'var(--ap-green-soft)' }}><Icon name="check" size={25} /></span>
              <b className={EMPTY_B}>All clear!</b>
              <p className={EMPTY_P}>No pending withdrawals, deposits or open support threads right now.</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 items-start [@media(max-width:1180px)]:grid-cols-1" style={{ marginTop: 16 }}>
        <div className={cn(CARD, CARD_PAD)}>
          <div className={CARD_H}><h3 className={CARD_H_H3}><Icon name="user" size={17} /> Newest members</h3><button type="button" className="inline-flex items-center gap-1 font-[650] text-[color:var(--ap-violet)] dark:text-[#E8CABB] text-[13px] cursor-pointer bg-transparent border-0 p-0 hover:underline hover:underline-offset-[3px]" onClick={() => navigate('members')}>All members <Icon name="chevronRight" size={13} /></button></div>
          <div className="flex flex-col">
            {newest.map((m) => (
              <div key={m.id} className={ROW}>
                <span className={cn(ROW_IC, ROW_IC_TONE.violet)}><Icon name="user" size={16} /></span>
                <span className={ROW_TX}><b className={ROW_TX_B}>{m.full_name || '—'} <span className="[font-family:var(--font-mono),Geist_Mono,ui-monospace,SFMono-Regular,Menlo,monospace] tabular-nums" style={{ fontSize: 11, color: 'var(--ap-muted)' }}>{m.username}</span></b><small className={ROW_TX_SMALL}>{m.referrals} invite{m.referrals === 1 ? '' : 's'} · joined {fmtDate(m.created_at)}</small></span>
                <span className={ROW_AMT}><b className={ROW_AMT_B}>{peso(m.balance)}</b><small className={ROW_AMT_SMALL}><span className={cn(CHIP, CHIP_TONE[m.role === 'member' ? 'slate' : 'violet'])} style={{ height: 20, fontSize: 10 }}>{m.role}</span></small></span>
              </div>
            ))}
          </div>
        </div>
        <div className={cn(CARD, CARD_PAD)}>
          <div className={CARD_H}><h3 className={CARD_H_H3}><Icon name="list" size={17} /> Recent admin activity</h3><small className={CARD_H_SMALL}>{data.audit?.length || 0} events</small></div>
          {recentAudit.length ? (
            <div className="flex flex-col">
              {recentAudit.map((a) => (
                <div key={a.id} className={ROW}>
                  <span className={ROW_IC}><Icon name="shield" size={16} /></span>
                  <span className={ROW_TX}><b className={ROW_TX_B}>{a.action}</b><small className={ROW_TX_SMALL}>{a.actor_name || 'system'}{a.target ? ` → ${a.target}` : ''}</small></span>
                  <span className={ROW_AMT}><b className={ROW_AMT_B} style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ap-muted)' }}>{fmtDateTime(a.created_at)}</b></span>
                </div>
              ))}
            </div>
          ) : (
            <div className={EMPTY} style={{ padding: '24px 12px' }}><b className={EMPTY_B}>No admin activity yet</b><p className={EMPTY_P}>Actions taken in the panel will be recorded here.</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
