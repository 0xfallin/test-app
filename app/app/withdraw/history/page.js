'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Icon from '../../../../components/icons.js';
import { useApi, ErrorBox, PageHead, EmptyState, Segmented, Modal } from '../../../../components/ui.js';
import EmotradexLoader from '../../../../components/EmotradexLoader.js';
import { peso, fmtDateTime, statusMeta, maskAccount } from '../../../../lib/format.js';
import useIsMobile from '../../../../components/useIsMobile.js';
import WithdrawHistoryMobile from '../../../../components/mobile/WithdrawHistoryMobile.js';

const CH_LABEL = { gcash: 'GCash', maya: 'Maya', gotyme: 'GoTyme', bank: 'Bank transfer' };


const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_PRIMARY_SM = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]! ${BTN_SM}`;

const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_PAD = `${CARD} p-5`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const BANNER = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_INFO = `${BANNER} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;
const BANNER_WARN = `${BANNER} bg-[var(--ap-gold-soft)] text-[color:color-mix(in_srgb,var(--ap-gold)_78%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-gold)_25%,transparent)]`;

const STATS = `grid gap-3 mb-4`;
const STAT = `flex items-center gap-[11px] px-[15px] py-[14px] rounded-[18px] bg-[var(--ap-card-bg)] border border-line shadow-sm min-w-0 [transition:box-shadow_.22s_ease] hover:shadow-[var(--ap-shadow-sm)] max-[560px]:p-3 max-[560px]:gap-2 max-[560px]:rounded-2xl`;
const STAT_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] max-[560px]:w-[34px] max-[560px]:h-[34px] max-[560px]:rounded-[10px]`;
const STAT_IC_TONES = {
  mint: `${STAT_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  gold: `${STAT_IC} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`,
  sky: `${STAT_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
};
const STAT_TX = `min-w-0 flex flex-col gap-px [&_small]:text-[11px] [&_small]:font-[600] [&_small]:text-muted [&_b]:text-[18px] [&_b]:font-[750] [&_b]:tracking-[-.025em] [&_b]:tabular-nums [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis max-[560px]:[&_b]:text-[15.5px] max-[560px]:[&_small]:text-[10px]`;

const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_DOT = `before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current`;
const CHIP_TONES = {
  ok: `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  mint: `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  warn: `${CHIP} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`,
  gold: `${CHIP} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`,
  bad: `${CHIP} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]`,
  rose: `${CHIP} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]`,
  sky: `${CHIP} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  violet: `${CHIP} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]`,
  slate: `${CHIP} bg-[var(--ap-slate-soft)] text-muted`,
};

const TABLE_WRAP = `overflow-x-auto rounded-2xl border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_76%,transparent)] max-[760px]:hidden`;
const TABLE = `w-full border-collapse text-[12.5px] [&_tr:last-child_td]:border-b-0 [&_tbody_tr:hover_td]:bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,transparent)]`;
const TH = `px-[14px] py-[11px] text-left text-[10.5px] font-[750] uppercase tracking-[.06em] text-dim bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] whitespace-nowrap border-b border-line`;
const TH_R = `${TH} text-right`;
const TD = `px-[14px] py-3 border-b border-[color-mix(in_srgb,var(--ap-border)_68%,transparent)] align-middle`;
const TD_R = `${TD} text-right`;
const TD_STRONG = `${TD} font-bold text-ink`;
const TD_R_STRONG = `${TD_STRONG} text-right`;
const TD_MUTED = `${TD} text-muted text-[11.5px]`;
const TD_R_MUTED = `${TD_MUTED} text-right`;
const TD_R_POS = `${TD} text-right font-bold text-[color:var(--ap-green)]`;
const TD_STRONG_MUTED = `font-bold text-ink text-[11.5px]`;

const LIST = `flex flex-col`;
const MOBILE_LIST = `${LIST} hidden max-[760px]:flex`;
const ROW = `group flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 first:pt-[2px] last:pb-[2px] last:border-b-0`;
const MOBILE_ROW = `${ROW} w-full text-left bg-transparent border-x-0 border-t-0 cursor-pointer`;
const ROW_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-base [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]`;
const ROW_IC_TONES = {
  mint: `${ROW_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  rose: `${ROW_IC} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]`,
  gold: `${ROW_IC} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`,
  sky: `${ROW_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  slate: `${ROW_IC} bg-[var(--ap-slate-soft)] text-muted`,
};
const ROW_TX = `flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:truncate [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:truncate`;
const ROW_AMT = `text-right flex-none flex flex-col gap-[2px] [&_b]:text-[13.5px] [&_b]:font-[720] [&_b]:tabular-nums [&_small]:text-[10.5px] [&_small]:text-muted`;

function toneClass(tone) {
  return tone === 'ok' ? 'mint' : tone === 'bad' ? 'rose' : tone === 'warn' ? 'gold' : 'sky';
}

function WithdrawHistoryDesktop() {
  const { data, loading, error, reload } = useApi('/api/withdrawals');
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState(null);

  const all = data?.withdrawals || [];
  const counts = useMemo(() => ({
    all: all.length,
    pending: all.filter((w) => w.status === 'pending' || w.status === 'processing').length,
    paid: all.filter((w) => w.status === 'paid').length,
    rejected: all.filter((w) => w.status === 'rejected' || w.status === 'failed').length,
  }), [all]);
  const filtered = useMemo(() => {
    if (tab === 'pending') return all.filter((w) => w.status === 'pending' || w.status === 'processing');
    if (tab === 'paid') return all.filter((w) => w.status === 'paid');
    if (tab === 'rejected') return all.filter((w) => w.status === 'rejected' || w.status === 'failed');
    return all;
  }, [all, tab]);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;

  const totalPaid = all.filter((w) => w.status === 'paid').reduce((s, w) => s + w.net, 0);
  const pending = all.filter((w) => w.status === 'pending' || w.status === 'processing');

  return (
    <div>
      <PageHead
        back={{ href: '/app/withdraw', label: 'Withdraw' }}
        icon="history"
        eyebrow="Payout records"
        title="Withdraw history"
        sub="Every payout request you’ve made, with its fee, destination wallet and current status."
        actions={<Link href="/app/withdraw" className={BTN_PRIMARY_SM}><Icon name="withdraw" size={15} /> New withdrawal</Link>}
      />

      <div className={`${STATS} grid-cols-3`}>
        <div className={STAT}><span className={STAT_IC_TONES.mint}><Icon name="cash" size={19} /></span><span className={STAT_TX}><small>Total received</small><b>{peso(totalPaid)}</b></span></div>
        <div className={STAT}><span className={STAT_IC_TONES.gold}><Icon name="clock" size={19} /></span><span className={STAT_TX}><small>In progress</small><b>{pending.length}</b></span></div>
        <div className={STAT}><span className={STAT_IC_TONES.sky}><Icon name="wallet" size={19} /></span><span className={STAT_TX}><small>Wallet balance</small><b>{peso(data?.balance || 0)}</b></span></div>
      </div>

      {pending.length ? (
        <div className={`${BANNER_INFO} mb-4`}>
          <Icon name="clock" size={18} />
          <span>You have {pending.length} withdrawal{pending.length === 1 ? '' : 's'} awaiting completion. Payouts are reviewed 24/7 — you’ll be notified once it’s sent.</span>
        </div>
      ) : null}

      <div className="mb-4">
        <Segmented
          ariaLabel="Filter withdrawals"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'pending', label: 'In progress', count: counts.pending },
            { id: 'paid', label: 'Paid', count: counts.paid },
            { id: 'rejected', label: 'Declined', count: counts.rejected },
          ]}
        />
      </div>

      <div className={CARD_PAD}>
        {filtered.length ? (
          <>
            <div className={TABLE_WRAP}>
              <table className={TABLE}>
                <thead><tr><th className={TH}>Date</th><th className={TH}>Destination</th><th className={TH_R}>Amount</th><th className={TH_R}>Fee</th><th className={TH_R}>Received</th><th className={TH}>Status</th><th className={TH} /></tr></thead>
                <tbody>
                  {filtered.map((w) => {
                    const st = statusMeta(w.status);
                    return (
                      <tr key={w.id} onClick={() => setSelected(w)} className="cursor-pointer">
                        <td className={TD_MUTED}>{fmtDateTime(w.created_at)}</td>
                        <td>
                          <div className={TD_STRONG_MUTED}>{w.bank || CH_LABEL[w.channel] || w.channel}</div>
                          <div className={TD_MUTED}>{maskAccount(w.account_number)} · {w.account_name}</div>
                        </td>
                        <td className={TD_R_STRONG}>{peso(w.amount)}</td>
                        <td className={TD_R_MUTED}>{w.fee > 0 ? peso(w.fee) : '—'}</td>
                        <td className={TD_R_POS}>{peso(w.net)}</td>
                        <td><span className={`${CHIP_TONES[st.tone] || CHIP_TONES.slate} ${CHIP_DOT}`}>{st.label}</span></td>
                        <td><Icon name="chevronRight" size={16} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className={MOBILE_LIST}>
              {filtered.map((w) => {
                const st = statusMeta(w.status);
                return (
                  <button key={w.id} type="button" className={MOBILE_ROW} onClick={() => setSelected(w)}>
                    <span className={ROW_IC_TONES[toneClass(st.tone)] || ROW_IC_TONES.sky}><Icon name="withdraw" size={17} /></span>
                    <span className={ROW_TX}>
                      <b>{peso(w.amount)} → {w.bank || CH_LABEL[w.channel] || w.channel}</b>
                      <small>{fmtDateTime(w.created_at)} · {st.label}</small>
                    </span>
                    <span className={ROW_AMT}><b>{peso(w.net)}</b><small>net</small></span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <EmptyState
            icon="history"
            title={tab === 'all' ? 'No withdrawals yet' : 'Nothing here'}
            text={tab === 'all' ? 'When you request a payout, it will show up here with its status and details.' : 'Try another filter to see your other payout requests.'}
          >
            {tab === 'all' ? <Link href="/app/withdraw" className={BTN_PRIMARY_SM}><Icon name="withdraw" size={15} /> Withdraw funds</Link> : null}
          </EmptyState>
        )}
      </div>

      <p className={`${MINI_NOTE} mt-[14px]`}>
        Pending withdrawals can be declined if the wallet details are incorrect — in that case the full amount is returned to your wallet automatically.
      </p>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Withdrawal details" sub={selected ? `Request #${selected.id}` : ''}>
        {selected ? (() => {
          const st = statusMeta(selected.status);
          return (
            <div>
              <div className="flex items-baseline justify-between gap-[10px] mb-[14px]">
                <span className="text-[34px] font-[760] tracking-[-.04em]">{peso(selected.amount)}</span>
                <span className={`${CHIP_TONES[st.tone] || CHIP_TONES.slate} ${CHIP_DOT}`}>{st.label}</span>
              </div>
              <div className={`${LIST} mb-[14px]`}>
                <div className={ROW}><span className={ROW_IC_TONES.sky}><Icon name="bank" size={17} /></span><span className={ROW_TX}><b>{selected.bank || CH_LABEL[selected.channel] || selected.channel}</b><small>{selected.account_name}</small></span><span className="font-mono tabular-nums text-[12px]">{selected.account_number}</span></div>
                <div className={ROW}><span className={ROW_IC_TONES.gold}><Icon name="cash" size={17} /></span><span className={ROW_TX}><b>Fee</b><small>Processing fee</small></span><b>{selected.fee > 0 ? peso(selected.fee) : 'Free'}</b></div>
                <div className={ROW}><span className={ROW_IC_TONES.mint}><Icon name="check" size={17} /></span><span className={ROW_TX}><b>Net amount</b><small>Amount sent to your account</small></span><b>{peso(selected.net)}</b></div>
                <div className={ROW}><span className={ROW_IC_TONES.slate}><Icon name="clock" size={17} /></span><span className={ROW_TX}><b>Requested</b><small>{fmtDateTime(selected.created_at)}</small></span></div>
                {selected.settled_at ? <div className={ROW}><span className={ROW_IC_TONES.slate}><Icon name="check" size={17} /></span><span className={ROW_TX}><b>{selected.status === 'paid' ? 'Paid' : 'Completed'}</b><small>{fmtDateTime(selected.settled_at)}</small></span></div> : null}
              </div>
              {selected.admin_note ? (
                <div className={BANNER_INFO}><Icon name="info" size={17} /><span><b>Note from support:</b> {selected.admin_note}</span></div>
              ) : null}
              {selected.status === 'rejected' || selected.status === 'failed' ? (
                <div className={`${BANNER_WARN} mt-[10px]`}><Icon name="refresh" size={17} /><span>The full withdrawal amount was returned to your wallet.</span></div>
              ) : null}
            </div>
          );
        })() : null}
      </Modal>
    </div>
  );
}

export default function WithdrawHistoryPage() {
  const isMobile = useIsMobile();
  if (isMobile) return <WithdrawHistoryMobile />;
  return <WithdrawHistoryDesktop />;
}
