'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import useIsMobile from '../../../components/useIsMobile.js';
import WithdrawMobile from '../../../components/mobile/WithdrawMobile.js';
import { useApi, api, toast, publishBalance, celebrate, ErrorBox, PageHead, Spinner, AnimatedNumber } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { peso, maskAccount, fmtDateTime, statusMeta } from '../../../lib/format.js';

const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center rounded-full font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]!`;
const BTN_SM = `gap-[5px] h-[34px] px-[13px] text-[12.5px]`;
const BTN_XL = `gap-[7px] h-[50px] px-[24px] text-[15px]`;
const BTN_PRIMARY_COLORS = `border border-transparent [background:var(--ap-grad)] text-[#1A110B] dark:text-[#150D09] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]`;
const BTN_SOFT_COLORS = `border border-transparent bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#ECD4C8]`;
const BTN_GHOST_COLORS = `border border-line bg-transparent text-ink hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]`;

const BTN_GHOST_SM = `${BTN_BASE} ${BTN_SM} ${BTN_GHOST_COLORS}`;
const BTN_SOFT_SM = `${BTN_BASE} ${BTN_SM} ${BTN_SOFT_COLORS}`;
const BTN_PRIMARY_SM = `${BTN_BASE} ${BTN_SM} ${BTN_PRIMARY_COLORS}`;
const BTN_PRIMARY_XL_BLOCK = `${BTN_BASE} ${BTN_XL} ${BTN_PRIMARY_COLORS} w-full`;

const LINK_CLASS = `inline-flex items-center gap-[4px] font-[650] text-[color:var(--ap-violet)] dark:text-[#E8CABB] text-[13px] cursor-pointer bg-transparent border-0 p-0 hover:underline hover:underline-offset-[3px]`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const FIELD = `flex flex-col gap-[6px] min-w-0 [&>label]:flex [&>label]:items-center [&>label]:justify-between [&>label]:gap-[8px] [&>label]:text-[12px] [&>label]:font-[700] [&>label]:text-muted [&>label]:tracking-[.01em]`;
const HINT = `text-[11.5px] text-muted leading-[1.45]`;
const BANNER_BASE = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_OK = `${BANNER_BASE} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] border-[color-mix(in_srgb,var(--ap-green)_22%,transparent)]`;
const BANNER_OK_POP = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] border-[color-mix(in_srgb,var(--ap-green)_22%,transparent)] [animation:ap-pop-in_.35s_cubic-bezier(.16,1.2,.3,1)_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_BAD = `${BANNER_BASE} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]`;
const BANNER_WARN = `${BANNER_BASE} bg-[var(--ap-gold-soft)] text-[color:color-mix(in_srgb,var(--ap-gold)_78%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-gold)_25%,transparent)]`;
const BANNER_INFO = `${BANNER_BASE} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;
const CARD_LG = `relative bg-[var(--ap-card-bg)] border border-[var(--ap-border)] rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease] p-[24px] max-[560px]:p-[16px]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;
const CALC_AMT = `flex items-center gap-[6px] h-[52px] px-[14px] rounded-[15px] border border-[var(--ap-border)] bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] [&>span]:text-[18px] [&>span]:font-[700] [&>span]:text-muted [&_input]:flex-1 [&_input]:min-w-0 [&_input]:border-0 [&_input]:outline-0 [&_input]:bg-transparent [&_input]:text-ink [&_input]:text-[22px] [&_input]:font-[750] [&_input]:tracking-[-.02em] [&_input]:tabular-nums`;
const PRESET_BASE = `relative overflow-hidden h-[34px] px-[13px] rounded-full border text-[12px] font-[680] cursor-pointer [transition:.16s] hover:-translate-y-px active:scale-[.97]`;
const PRESET_DEFAULT = `${PRESET_BASE} border-[var(--ap-border)] bg-[color-mix(in_srgb,var(--surface,#fff)_70%,transparent)] text-muted hover:text-ink hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]`;
const PRESET_ON = `${PRESET_BASE} border-[color-mix(in_srgb,var(--ap-violet)_40%,transparent)] bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`;
const PRESET_MAX = `${PRESET_BASE} border-[color-mix(in_srgb,var(--ap-gold)_35%,transparent)] bg-[var(--ap-gold-soft)] text-[#B77900]`;
const WALLET_LAYOUT = `flex items-center gap-[10px] w-full p-[10px_12px] rounded-[15px] border text-ink text-left cursor-pointer [transition:border-color_.15s,box-shadow_.15s,background_.15s]`;
const WALLET_OFF = `${WALLET_LAYOUT} border-[var(--ap-border)] bg-[color-mix(in_srgb,var(--surface,#fff)_72%,transparent)] hover:border-[color-mix(in_srgb,var(--ap-violet)_35%,transparent)]`;
const WALLET_ON = `${WALLET_LAYOUT} border-[color-mix(in_srgb,var(--ap-violet)_55%,transparent)] [box-shadow:0_0_0_3px_var(--ap-violet-soft)] bg-[color-mix(in_srgb,var(--ap-violet)_6%,var(--surface,#fff))]`;
const CHANNEL_IC = `w-[38px] h-[38px] rounded-[12px] flex-none grid place-items-center bg-[color-mix(in_srgb,var(--cc,#D2663E)_14%,transparent)] text-[color:var(--cc,var(--ap-violet))]`;
const CHANNEL_TX = `flex-1 min-w-0 flex flex-col gap-px [&_b]:text-[13px] [&_b]:font-[700] [&_small]:text-[11px] [&_small]:text-muted [&_small]:leading-[1.35]`;
const RADIO_BASE = `w-[18px] h-[18px] rounded-full border-2 flex-none grid place-items-center [transition:.15s]`;
const RADIO_OFF = `${RADIO_BASE} border-[var(--ap-border)]`;
const RADIO_ON = `${RADIO_BASE} border-[var(--ap-violet)] after:content-[''] after:w-[8px] after:h-[8px] after:rounded-full after:bg-[var(--ap-violet)]`;
const WD_LINE = `flex items-baseline justify-between gap-[10px] px-0 py-[5px] text-[12.5px] text-muted [&_b]:text-ink [&_b]:font-[700] [&_b]:tabular-nums [&_b]:text-right`;
const WD_LINE_TOTAL = `flex items-baseline justify-between gap-[10px] px-0 pt-[10px] pb-[5px] mt-[6px] border-t border-dashed border-[var(--ap-border)] text-[13.5px] font-[700] text-ink [&_b]:font-[770] [&_b]:text-[18px] [&_b]:tracking-[-.02em] [&_b]:tabular-nums [&_b]:text-right [&_b]:[transition:color_.2s_ease]`;
const WD_SUMMARY_ANIM = `inline-flex items-baseline gap-[2px] tabular-nums`;
const CHIP_BASE = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_TONES = {
  ok: `${CHIP_BASE} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  warn: `${CHIP_BASE} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`,
  bad: `${CHIP_BASE} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]`,
  sky: `${CHIP_BASE} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  slate: `${CHIP_BASE} bg-[var(--ap-slate-soft)] text-muted`,
};
const EMPTY = `flex flex-col items-center justify-center text-center gap-[7px] p-[36px_20px] [&_b]:text-[15px] [&_b]:font-[700] [&_p]:text-[12.5px] [&_p]:text-muted [&_p]:max-w-[360px] [&_p]:leading-[1.55]`;
const EMPTY_ICO = `w-[56px] h-[56px] rounded-[18px] grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-grad-soft)] mb-[4px]`;
const ROW = `flex items-center gap-[12px] p-[13px_2px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 last:border-b-0 last:pb-[2px] first:pt-[2px] [&:hover>*:first-child]:translate-y-[-1px] [&:hover>*:first-child]:scale-[1.04]`;
const ROW_IC_BASE = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-[16px] [transition:transform_.18s_ease]`;
const ROW_IC_MINT = `${ROW_IC_BASE} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const ROW_IC_ROSE = `${ROW_IC_BASE} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]`;
const ROW_IC_GOLD = `${ROW_IC_BASE} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`;
const ROW_IC_SKY = `${ROW_IC_BASE} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`;
const ROW_TX = `flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis`;
const ROW_AMT = `text-right flex-none flex flex-col gap-[2px] [&_b]:text-[13.5px] [&_b]:font-[720] [&_b]:tabular-nums [&_small]:text-[10.5px] [&_small]:text-muted`;
const WD_RULES = `mt-[12px] rounded-[18px] border border-[var(--ap-border)] bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,var(--surface,#fff))] overflow-hidden [&_details+details]:border-t [&_details+details]:border-[color-mix(in_srgb,var(--ap-ink)_6%,transparent)] [&_summary]:[list-style:none] [&_summary]:flex [&_summary]:items-center [&_summary]:justify-between [&_summary]:gap-[8px] [&_summary]:p-[11px_13px] [&_summary]:text-[12.5px] [&_summary]:font-[680] [&_summary]:cursor-pointer [&_summary]:select-none [&_summary::-webkit-details-marker]:hidden [&_summary_svg]:text-muted [&_summary_svg]:[transition:transform_.22s_ease] [&_summary_svg]:flex-none [&_details[open]_summary_svg]:rotate-180 [&_details[open]_summary_svg]:text-[color:var(--ap-violet)]`;
const WD_RULES_BODY = `p-[0_13px_12px] text-[11.5px] text-muted leading-[1.55] [animation:ap-fade-in_.22s_ease_both] [&_ul]:m-0 [&_ul]:pl-[16px] [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-[4px]`;

const CH_LABEL = { gcash: 'GCash', maya: 'Maya', gotyme: 'GoTyme', bank: 'Bank transfer' };

function walletTitle(w) {
  if (!w) return 'Payout wallet';
  return w.kind === 'bank' ? (w.bank || 'Bank account') : (CH_LABEL[w.channel] || w.channel);
}

function WithdrawDesktop() {
  const { data, loading, error, reload } = useApi('/api/withdrawals');
  const [amount, setAmount] = useState('');
  const [walletKind, setWalletKind] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(null);

  const wallets = data?.wallets || [];
  const settings = data?.settings || {};
  const balance = Number(data?.balance || 0);

  useEffect(() => {
    if (!wallets.length) { if (walletKind) setWalletKind(''); return; }
    if (!wallets.some((w) => w.kind === walletKind)) setWalletKind(wallets[0].kind);
  }, [wallets, walletKind]);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const min = Number(settings.min_withdraw || 100);
  const max = Number(settings.max_withdraw || 50000);
  const feePct = Number(settings.withdraw_fee_pct || 0);
  const feeFlat = Number(settings.withdraw_fee_flat || 0);
  const amt = Number(String(amount).replace(/[^\d]/g, '')) || 0;
  const fee = amt > 0 ? Math.round((feeFlat + (amt * feePct) / 100) * 100) / 100 : 0;
  const net = Math.max(0, Math.round((amt - fee) * 100) / 100);
  const selected = wallets.find((w) => w.kind === walletKind) || null;
  const locked = !!data.withdraw_locked;
  const maintenance = !!settings.withdraw_locked_all || !!settings.payout_maintenance;
  const active = !!data.has_active;
  const cap = Math.min(max, Math.floor(balance));
  const blocked = locked || maintenance || active || wallets.length === 0;

  const recent = (data.withdrawals || []).slice(0, 3);

  function setAmt(v) {
    setFormError('');
    setSuccess(null);
    setAmount(String(v).replace(/[^\d]/g, '').slice(0, 9));
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setFormError('');
    setSuccess(null);
    if (locked) { setFormError('Withdrawals on hold. Please contact support.'); return; }
    if (maintenance) { setFormError('Payouts are under maintenance. Please try again shortly.'); return; }
    if (active) { setFormError('A withdrawal is already in progress. Please wait for it to finish.'); return; }
    if (!wallets.length) { setFormError('Add a payout wallet first.'); return; }
    if (!Number.isFinite(amt) || amt <= 0) { setFormError('Enter an amount.'); return; }
    if (amt < min) { setFormError(`Minimum withdrawal is ${peso(min, { decimals: 0 })}.`); return; }
    if (amt > max) { setFormError(`Maximum withdrawal is ${peso(max, { decimals: 0 })}.`); return; }
    if (amt > balance) { setFormError('Not enough in wallet.'); return; }
    setBusy(true);
    try {
      const res = await api('/api/withdrawals', { method: 'POST', body: { amount: amt, walletKind: selected?.kind || walletKind } });
      if (res.balance != null) publishBalance(res.balance);
      setSuccess(res.withdrawal);
      setAmount('');
      celebrate({ coins: true, count: 70 });
      toast(res.withdrawal.status === 'paid' ? 'Withdrawal paid!' : 'Withdrawal requested.');
      await reload({ silent: true });
    } catch (err) {
      setFormError(err.message || 'Could not request the withdrawal.');
    } finally {
      setBusy(false);
    }
  }

  const presets = [min, 500, 1000, 2500].filter((v, i, a) => v >= min && v <= cap && a.indexOf(v) === i);

  return (
    <div>
      <PageHead
        icon="withdraw"
        eyebrow="Cash out"
        title="Withdraw"
        sub="Move your wallet balance to your GCash, Maya, GoTyme or bank account. Requests are reviewed 24/7."
        actions={<Link href="/app/payout" className={BTN_GHOST_SM}><Icon name="bank" size={15} /> Payout wallets</Link>}
      />

      {success ? (
        <div className={BANNER_OK_POP} style={{ marginBottom: 16, alignItems: 'center' }}>
          <Icon name="check" size={18} />
          <span style={{ flex: 1 }}>
            {success.status === 'paid'
              ? <>Withdrawal paid — <b>{peso(success.net)}</b> sent to your {success.bank || CH_LABEL[success.channel] || success.channel} account.</>
              : <>Withdrawal request for <b>{peso(success.amount)}</b> submitted. We’ll send <b>{peso(success.net)}</b> to {success.bank || CH_LABEL[success.channel] || success.channel} once approved.</>}
          </span>
          <Link href="/app/withdraw/history" className={BTN_SOFT_SM}>Track status</Link>
        </div>
      ) : null}

      {locked ? (
        <div className={BANNER_BAD} style={{ marginBottom: 16 }}>
          <Icon name="lock" size={18} />
          <span><b>Withdrawals on hold.</b> {data.lock_reason || 'Your account is under review — please contact support.'}</span>
        </div>
      ) : null}
      {maintenance ? (
        <div className={BANNER_WARN} style={{ marginBottom: 16 }}>
          <Icon name="warning" size={18} />
          <span><b>Payouts under maintenance.</b> Withdrawals are paused briefly. Please try again shortly.</span>
        </div>
      ) : null}
      {active ? (
        <div className={BANNER_INFO} style={{ marginBottom: 16 }}>
          <Icon name="clock" size={18} />
          <span><b>A withdrawal is in progress.</b> You can request another one once it is completed. <Link href="/app/withdraw/history" className={LINK_CLASS}>View status</Link></span>
        </div>
      ) : null}

      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)] gap-[16px] items-start max-[960px]:grid-cols-1">
        <form className={CARD_LG} onSubmit={submit} noValidate>
          <div className={CARD_H}>
            <h3><Icon name="cash" size={17} /> Withdrawal amount</h3>
            <small>Withdrawable: <b style={{ color: 'var(--ap-ink)' }}>{peso(balance)}</b></small>
          </div>
          <div className={FIELD} style={{ marginBottom: 12 }}>
            <label htmlFor="wd-amount">Amount <span className={HINT}>{peso(min, { decimals: 0 })} – {peso(max, { decimals: 0 })} · whole pesos</span></label>
            <div className={CALC_AMT}>
              <span>₱</span>
              <input
                id="wd-amount" inputMode="numeric" autoComplete="off" placeholder="0"
                value={amount} onChange={(e) => setAmt(e.target.value)} aria-label="Withdrawal amount"
              />
            </div>
            <div className="flex flex-wrap gap-[6px] mt-[4px]">
              {presets.map((v) => (
                <button key={v} type="button" className={amt === v ? PRESET_ON : PRESET_DEFAULT} onClick={() => setAmt(v)}>{peso(v, { decimals: 0 })}</button>
              ))}
              {cap >= min ? <button type="button" className={PRESET_MAX} onClick={() => setAmt(cap)}>Max {peso(cap, { decimals: 0 })}</button> : null}
            </div>
          </div>

          <div className={FIELD} style={{ marginBottom: 14 }}>
            <label>Payout wallet <span className={HINT}>{wallets.length ? 'Choose where to send' : 'None saved yet'}</span></label>
            {wallets.length ? (
              <div className="flex flex-col gap-[8px] mt-[2px]" role="radiogroup" aria-label="Payout wallet">
                {wallets.map((w) => (
                  <button
                    key={w.kind} type="button" role="radio" aria-checked={walletKind === w.kind}
                    className={walletKind === w.kind ? WALLET_ON : WALLET_OFF}
                    onClick={() => { setWalletKind(w.kind); setFormError(''); }}
                  >
                    <span className={CHANNEL_IC} style={{ '--cc': w.kind === 'bank' ? '#6E4FEF' : '#16A7C7' }}>
                      <Icon name={w.kind === 'bank' ? 'bank' : 'phone'} size={18} />
                    </span>
                    <span className={CHANNEL_TX}>
                      <b>{walletTitle(w)}</b>
                      <small>{maskAccount(w.account_number)} · {w.account_name}</small>
                    </span>
                    <span className={walletKind === w.kind ? RADIO_ON : RADIO_OFF} aria-hidden="true" />
                  </button>
                ))}
              </div>
            ) : (
              <div className={BANNER_INFO} style={{ alignItems: 'center' }}>
                <Icon name="bank" size={18} />
                <span style={{ flex: 1 }}>Add a payout wallet first so we know where to send your money.</span>
                <Link href="/app/payout" className={BTN_PRIMARY_SM}>Add payout wallet</Link>
              </div>
            )}
            {wallets.length ? <Link href="/app/payout" className={LINK_CLASS} style={{ fontSize: 12, marginTop: 2 }}><Icon name="edit" size={13} /> Manage payout wallets</Link> : null}
          </div>

          {formError ? (
            <div className={BANNER_BAD} style={{ marginBottom: 12 }}>
              <Icon name="warning" size={17} />
              <span style={{ flex: 1 }}>{formError}</span>
              {/payout wallet/i.test(formError) ? <Link href="/app/payout" className={BTN_SOFT_SM}>Add wallet</Link> : null}
            </div>
          ) : null}

          <button type="submit" className={BTN_PRIMARY_XL_BLOCK} disabled={busy || blocked}>
            {busy ? <Spinner label="Sending request…" small /> : locked ? 'Withdrawals on hold' : maintenance ? 'Payouts under maintenance' : active ? 'Withdrawal in progress' : !wallets.length ? 'Add a payout wallet first' : <>Withdraw {amt > 0 ? peso(amt) : 'funds'} <Icon name="arrowRight" size={16} /></>}
          </button>
          <p className={MINI_NOTE} style={{ marginTop: 10, textAlign: 'center' }}>Requests are open 24/7. Approved payouts are sent to your chosen wallet.</p>

          <div className={WD_RULES}>
            <details open>
              <summary>Payout limits <Icon name="chevronDown" size={16} /></summary>
              <div className={WD_RULES_BODY}>
                <ul>
                  <li>Minimum withdrawal: <b>{peso(min, { decimals: 0 })}</b></li>
                  <li>Maximum per request: <b>{peso(max, { decimals: 0 })}</b></li>
                  <li>One active request at a time — wait for it to finish before requesting again.</li>
                </ul>
              </div>
            </details>
            <details>
              <summary>Fees &amp; processing <Icon name="chevronDown" size={16} /></summary>
              <div className={WD_RULES_BODY}>
                <ul>
                  <li>Payout fee: <b>{feePct > 0 || feeFlat > 0 ? `${feeFlat > 0 ? peso(feeFlat) : ''}${feePct > 0 ? ` + ${feePct}%` : ''}` : 'Free'}</b></li>
                  <li>Requests are reviewed 24/7 and sent to your saved wallet once approved.</li>
                  <li>No turnover requirements — withdraw whenever you have at least {peso(min, { decimals: 0 })}.</li>
                </ul>
              </div>
            </details>
            <details>
              <summary>Keeping your payout safe <Icon name="chevronDown" size={16} /></summary>
              <div className={WD_RULES_BODY}>
                <ul>
                  <li>Make sure your payout wallet name matches your EmotradeX account name.</li>
                  <li>You can only change a payout wallet when there is no pending or processing withdrawal.</li>
                  <li>Double-check the account number before requesting a withdrawal.</li>
                </ul>
              </div>
            </details>
          </div>
        </form>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className={`${CARD_LG} overflow-hidden before:content-[''] before:absolute before:right-[-40px] before:top-[-40px] before:w-[120px] before:h-[120px] before:rounded-full before:bg-[radial-gradient(circle,rgba(213,113,76,.16),transparent_70%)] before:pointer-events-none`}>
            <div className={CARD_H}><h3><Icon name="list" size={17} /> Summary</h3></div>
            <div className={WD_LINE}><span>Wallet balance</span><b><AnimatedNumber value={balance} format={(n) => peso(n)} duration={760} /></b></div>
            <div className={WD_LINE}><span>Withdrawal amount</span><b><AnimatedNumber value={amt} format={(n) => peso(n)} duration={520} /></b></div>
            <div className={WD_LINE}><span>Fee{feePct > 0 ? ` (${feePct}%)` : ''}{feeFlat > 0 ? ` + ${peso(feeFlat)}` : ''}</span><b>{fee > 0 ? `− ${peso(fee)}` : 'Free'}</b></div>
            <div className={WD_LINE_TOTAL}><span>You receive</span><b className={WD_SUMMARY_ANIM}><AnimatedNumber value={net} format={(n) => peso(n)} duration={520} /></b></div>
            <div className={WD_LINE}><span>Balance after</span><b><AnimatedNumber value={Math.max(0, balance - amt)} format={(n) => peso(n)} duration={520} /></b></div>
            <div className={BANNER_INFO} style={{ marginTop: 12 }}>
              <Icon name="info" size={16} />
              <span>No turnover requirements. Withdraw whenever you have at least {peso(min, { decimals: 0 })} in your wallet{fee > 0 ? ', minus the payout fee' : ''}.</span>
            </div>
          </div>

          <div className={CARD_LG}>
            <div className={CARD_H}>
              <h3><Icon name="history" size={17} /> Recent withdrawals</h3>
              <Link href="/app/withdraw/history" className={LINK_CLASS} style={{ fontSize: 12 }}>See all <Icon name="chevronRight" size={13} /></Link>
            </div>
            {recent.length ? (
              <div className="flex flex-col">
                {recent.map((w) => {
                  const st = statusMeta(w.status);
                  return (
                    <div key={w.id} className={ROW}>
                      <span className={st.tone === 'ok' ? ROW_IC_MINT : st.tone === 'bad' ? ROW_IC_ROSE : st.tone === 'warn' ? ROW_IC_GOLD : ROW_IC_SKY}><Icon name="withdraw" size={17} /></span>
                      <span className={ROW_TX}><b>{peso(w.amount)}</b><small>{w.bank || CH_LABEL[w.channel] || w.channel} · {fmtDateTime(w.created_at)}</small></span>
                      <span className={ROW_AMT}><b>−{peso(w.net)}</b><small><span className={CHIP_TONES[st.tone] || CHIP_TONES.slate} style={{ height: 20, fontSize: 10 }}>{st.label}</span></small></span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={EMPTY} style={{ padding: '22px 12px' }}>
                <span className={EMPTY_ICO}><Icon name="history" size={24} /></span>
                <b>No withdrawals yet</b>
                <p>Your payout requests and their status will appear here.</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function WithdrawPage() {
  const isMobile = useIsMobile();
  if (isMobile) return <WithdrawMobile />;
  return <WithdrawDesktop />;
}
