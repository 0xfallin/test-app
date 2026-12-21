'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Icon from '../../../components/icons.js';
import { useApi, api, toast, publishBalance, celebrate, ErrorBox, PageHead, Spinner, AnimatedNumber } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { peso, fmtDateTime } from '../../../lib/format.js';
import { ROBOT_META } from '../../../lib/catalog.js';
import useIsMobile from '../../../components/useIsMobile.js';
import TopupMobile from '../../../components/mobile/TopupMobile.js';

const CHANNELS = [
  { id: 'gcash', label: 'GCash', sub: 'Pay in your GCash app', icon: 'phone', color: '#2D74F4' },
  { id: 'qrph', label: 'QR Ph', sub: 'Any bank or e-wallet app', icon: 'qr', color: '#0E9F6E' },
  { id: 'maya', label: 'Maya', sub: 'Pay in your Maya app', icon: 'wallet', color: '#0FA36B' },
  { id: 'gotyme', label: 'GoTyme', sub: 'Pay from GoTyme Bank', icon: 'bank', color: '#2D8FE8' },
];

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'back'];

const STATUS_CHIP = { pending: 'warn', credited: 'ok', failed: 'bad' };

const BTN_CORE = 'relative overflow-hidden inline-flex items-center justify-center rounded-full border cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed aria-disabled:[transform:none]!';
const BTN_SIZE = ' gap-[7px] h-[42px] px-[18px] text-[13.5px] font-[680] tracking-[-.005em]';
const BTN_SM_SIZE = ' gap-[5px] h-[34px] px-[13px] text-[12.5px] font-[680] tracking-[-.005em]';
const BTN_XL_SIZE = ' gap-[7px] h-[50px] px-[24px] text-[15px] font-[680] tracking-[-.005em]';
const BTN_PRIMARY = `${BTN_CORE} ${BTN_SIZE} border-transparent bg-[var(--ap-grad)] text-[#1A110B] shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)] dark:text-[#150D09]`;
const BTN_SOFT = `${BTN_CORE} ${BTN_SIZE} border-transparent bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#ECD4C8]`;
const BTN_SOFT_SM = `${BTN_CORE} ${BTN_SM_SIZE} border-transparent bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#ECD4C8]`;
const BTN_GHOST = `${BTN_CORE} ${BTN_SIZE} border-[var(--ap-border)] bg-transparent text-[color:var(--ap-ink)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]`;
const BTN_GHOST_SM = `${BTN_CORE} ${BTN_SM_SIZE} border-[var(--ap-border)] bg-transparent text-[color:var(--ap-ink)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]`;
const BTN_PRIMARY_XL = `${BTN_CORE} ${BTN_XL_SIZE} border-transparent bg-[var(--ap-grad)] text-[#1A110B] shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)] dark:text-[#150D09]`;

const CARD = 'relative border border-[var(--ap-border)] rounded-[var(--ap-r)] shadow-[var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';
const CARD_BG = ' bg-[var(--ap-card-bg)]';
const CARD_TINT_BG = ' bg-[linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]';
const CARD_PAD = ' p-5 max-[560px]:p-4';
const CARD_PAD_LG = ' p-6 max-[560px]:p-4';

const CHIP = 'inline-flex items-center gap-[5px] h-6 px-[9px] rounded-full text-[11px] font-bold tracking-[.01em] whitespace-nowrap border border-transparent';
const CHIP_SLATE = `${CHIP} bg-[var(--ap-slate-soft)] text-muted`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const CHIP_WARN = `${CHIP} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`;
const CHIP_BAD = `${CHIP} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]`;
const CHIP_SKY = `${CHIP} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`;
const CHIP_VIOLET = `${CHIP} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]`;
const CHIP_DOT = " before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current";

const BANNER = 'flex items-start gap-[10px] px-[14px] py-3 rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&>svg]:flex-none [&>svg]:mt-px';
const BANNER_BAD = `${BANNER} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]`;
const BANNER_INFO = `${BANNER} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;

const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const MINI_NOTE = 'text-[11px] leading-[1.5] text-muted';
const LINK = 'inline-flex items-center gap-1 font-[650] text-[color:var(--ap-violet)] dark:text-[#E8CABB] text-[13px] cursor-pointer bg-transparent border-0 p-0 hover:underline hover:underline-offset-[3px]';
const MONO = 'font-mono tabular-nums';
const SECTION_HEAD = 'flex items-center justify-between gap-3 mt-[22px] mr-0 mb-3 ml-0 flex-wrap';
const SECTION_H2 = 'text-[17px] font-[720] tracking-[-.02em] flex items-center gap-2';
const CARD_H = 'flex items-center justify-between gap-[10px] mb-[14px]';
const CARD_H3 = 'text-[15.5px] font-[720] tracking-[-.02em] flex items-center gap-[7px] [&>svg]:text-[color:var(--ap-violet)]';
const CARD_H_SMALL = 'text-[11.5px] text-muted font-[550]';
const LIST = 'flex flex-col';
const ROW = 'group flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 first:pt-[2px] last:pb-[2px] last:border-b-0';
const ROW_IC = 'w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-base [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]';
const ROW_IC_SLATE = `${ROW_IC} bg-[var(--ap-slate-soft)] text-muted`;
const ROW_IC_SKY = `${ROW_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`;
const ROW_IC_VIOLET = `${ROW_IC} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`;
const ROW_IC_MINT = `${ROW_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const ROW_IC_ROSE = `${ROW_IC} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]`;
const ROW_IC_GOLD = `${ROW_IC} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`;
const ROW_TX = 'flex-1 min-w-0 flex flex-col gap-[2px]';
const ROW_TX_B = 'text-[13px] font-[650] truncate';
const ROW_TX_SMALL = 'text-[11.5px] text-muted truncate';
const ROW_AMT = 'text-right flex-none flex flex-col gap-[2px]';
const ROW_AMT_B = 'text-[13.5px] font-[720] tabular-nums';
const ROW_AMT_SMALL = 'text-[10.5px] text-muted';
const SUBMIT_BLOCK = ' w-full';
const AMT_PRESET_BASE = 'h-8 px-3 rounded-full border text-[12px] font-[650] cursor-pointer [transition:transform_.15s_ease,color_.15s_ease,border-color_.15s_ease,background_.15s_ease] hover:-translate-y-px';
const AMT_PRESET_ON = `${AMT_PRESET_BASE} border-[color-mix(in_srgb,var(--ap-violet)_40%,transparent)] bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`;
const AMT_PRESET_OFF = `${AMT_PRESET_BASE} border-[var(--ap-border)] bg-[color-mix(in_srgb,var(--surface,#fff)_70%,transparent)] text-muted hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] hover:text-[color:var(--ap-ink)]`;

function depositLabel(d) {
  if (d.robot_kind) {
    const meta = ROBOT_META[d.robot_kind] || ROBOT_META.nova;
    return `${meta.name} robot`;
  }
  return 'Wallet top-up';
}

function TopupClient() {
  const sp = useSearchParams();
  const planParam = sp.get('plan') || '';
  const amountParam = sp.get('amount') || '';

  const bots = useApi('/api/bots');
  const history = useApi('/api/pay/history');

  const plans = bots.data?.plans || [];
  const plan = useMemo(
    () => (planParam ? plans.find((p) => p.id === planParam || p.kind === planParam) || null : null),
    [plans, planParam]
  );
  const settings = bots.data?.settings || {};
  const balance = Number(bots.data?.balance || 0);

  const [amount, setAmount] = useState(amountParam);
  const replaceRef = useRef(!!amountParam);
  const [channel, setChannel] = useState('gcash');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [checkout, setCheckout] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState(null);
  const [keypadOpen, setKeypadOpen] = useState(false);

  const isPlan = !!planParam;

  useEffect(() => {
    if (isPlan && plan && !amount && bots.data) {
      replaceRef.current = true;
      const shortfall = Math.max(0, Math.ceil(Number(plan.min_amount) - balance));
      setAmount(String(Math.max(shortfall, Number(settings.min_deposit || 100))));
    }
  }, [isPlan, plan, amount, bots.data, balance, settings.min_deposit]);

  if (isPlan && bots.data && !plan) {
    return (
      <div>
        <PageHead back={{ href: '/app/bots', label: 'All robots' }} title="Robot not found" sub="That robot isn’t available to hire right now." />
        <Link href="/app/bots" className={BTN_PRIMARY}><Icon name="arrowLeft" size={15} /> Back to robots</Link>
      </div>
    );
  }

  if ((bots.loading && !bots.data) || (history.loading && !history.data)) {
    return <EmotradexLoader />;
  }
  if (bots.error && !bots.data) return <ErrorBox message={bots.error} onRetry={bots.reload} />;

  const minAmt = Number(settings.min_deposit || 100);
  const maxAmt = Number(settings.max_deposit || 50000);
  const amtNum = Number(String(amount).replace(/,/g, ''));
  const amt = Number.isFinite(amtNum) ? amtNum : 0;
  const planDaily = isPlan && plan ? Number(plan.daily_min ?? (Number(plan.min_amount) * Number(plan.total_pct)) / (Number(plan.days || 200) * 100)) : 0;
  const planTotal = isPlan && plan ? Number(plan.total_min ?? (Number(plan.min_amount) * Number(plan.total_pct)) / 100) : 0;

  const presets = [300, 500, 1000, 3000].filter((v) => v >= minAmt && v <= maxAmt);

  const deposits = history.data?.deposits || [];

  function normalizeAmount(v) {
    return String(v).replace(/[^\d]/g, '').slice(0, 9);
  }

  function pickAmount(v) {
    replaceRef.current = false;
    setFormError('');
    setAmount(String(v));
  }

  function pressKey(k) {
    setFormError('');
    if (k === 'back') {
      replaceRef.current = false;
      setAmount((a) => normalizeAmount(String(a).slice(0, -1)));
      return;
    }
    const replace = replaceRef.current;
    replaceRef.current = false;
    setAmount((a) => {
      let next;
      if (replace) {
        next = normalizeAmount(k).replace(/^0+(?=\d)/, '');
      } else {
        next = String(a || '');
        if (next === '0') next = '';
        next = normalizeAmount(`${next}${k}`).replace(/^0+(?=\d)/, '').slice(0, 9);
      }
      return next;
    });
  }

  async function startCheckout(e) {
    if (e?.preventDefault) e.preventDefault();
    setFormError('');
    if (!Number.isFinite(amt) || amt <= 0) { setFormError('Enter an amount to top up.'); return; }
    if (amt < minAmt) { setFormError(`Minimum is ${peso(minAmt, { decimals: 0 })}.`); return; }
    if (amt > maxAmt) { setFormError(`Maximum is ${peso(maxAmt, { decimals: 0 })}.`); return; }
    setBusy(true);
    try {
      const res = await api('/api/pay/deposit', {
        method: 'POST',
        body: { amount: amt, channel },
      });
      setResult(null);
      setCheckout(res.deposit);
      history.reload({ silent: true });
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
    } catch (err) {
      setFormError(err.message || 'Could not start the payment.');
    } finally {
      setBusy(false);
    }
  }

  async function confirmPayment() {
    if (!checkout || confirming) return;
    setConfirming(true);
    setFormError('');
    try {
      const res = await api('/api/pay/status', {
        method: 'POST',
        body: { order_id: checkout.order_id, action: 'confirm' },
      });
      setResult(res);
      setCheckout(null);
      if (res.balance != null) publishBalance(res.balance);
      history.reload({ silent: true });
      bots.reload({ silent: true });
      celebrate({ coins: true, count: 90 });
      toast('Top-up successful!');
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
    } catch (err) {
      setFormError(err.message || 'Could not confirm the payment. Try again.');
    } finally {
      setConfirming(false);
    }
  }

  async function cancelPayment() {
    if (!checkout || confirming) return;
    setConfirming(true);
    try {
      await api('/api/pay/status', { method: 'POST', body: { order_id: checkout.order_id, action: 'cancel' } });
      setCheckout(null);
      toast('Payment cancelled.');
      history.reload({ silent: true });
    } catch (err) {
      toast(err.message || 'Could not cancel the payment.', 'error');
    } finally {
      setConfirming(false);
    }
  }

  function resumePayment(d) {
    setResult(null);
    setFormError('');
    setCheckout(d);
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  }

  const activeChannel = CHANNELS.find((c) => c.id === (checkout?.channel || channel)) || CHANNELS[0];

  return (
    <div>
      <PageHead
        back={isPlan ? { href: `/app/bots/${plan?.kind || ''}`, label: 'Robot details' } : undefined}
        icon="topup"
        eyebrow={isPlan && plan ? `Top up · ${plan.name} robot` : 'Cashier'}
        title={isPlan && plan ? `Top up for ${plan.name}` : 'Top up wallet'}
        sub={isPlan && plan
          ? `Add funds to your wallet, then activate ${plan.name} from your balance. It needs at least ${peso(plan.min_amount, { decimals: 0 })} in usable wallet balance.`
          : 'Add funds to your wallet via GCash, QR Ph, Maya or GoTyme. Your balance updates the moment payment is confirmed.'}
        actions={<Link href="/app/withdraw/history" className={`${BTN_GHOST_SM}`}><Icon name="history" size={15} /> Top-up history</Link>}
      />

      {result ? (
        <div className={`${CARD} ${CARD_BG} ${CARD_PAD_LG} flex flex-col items-center text-center gap-[10px] max-w-[760px] mx-auto mb-1`}>
          <div className="w-[74px] h-[74px] rounded-full grid place-items-center mb-1 bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] [animation:ap-success-ring_.55s_cubic-bezier(.16,1.3,.3,1)_both]"><Icon name="check" size={34} /></div>
          <h2 className="text-[clamp(22px,2.8vw,28px)] font-[760] tracking-[-.03em] [animation:ap-pop-in_.4s_.08s_cubic-bezier(.16,1.2,.3,1)_both]">Top-up successful</h2>
          <p className={`${SUB}`} style={{ textAlign: 'center' }}>
            {peso(result.deposit?.amount || 0)} is now in your wallet. New balance: <b>{peso(result.balance ?? balance)}</b>.
          </p>
          {isPlan && plan && Number(result.balance ?? balance) < Number(plan.min_amount) ? (
            <div className={BANNER_INFO} style={{ maxWidth: 540 }}>
              <Icon name="info" size={17} />
              <span>You need {peso(Number(plan.min_amount) - Number(result.balance ?? balance))} more to activate {plan.name}.</span>
            </div>
          ) : null}
          <div className="flex items-center justify-center gap-2 flex-wrap mt-2">
            {isPlan && plan && Number(result.balance ?? balance) >= Number(plan.min_amount) ? (
              <Link href={`/app/bots/${plan.kind}`} className={BTN_PRIMARY}>Activate {plan.name} <Icon name="arrowRight" size={15} /></Link>
            ) : (
              <Link href="/app/bots" className={BTN_PRIMARY}>Hire a robot <Icon name="arrowRight" size={15} /></Link>
            )}
            <Link href="/app/withdraw" className={BTN_GHOST}>Withdraw</Link>
            <button type="button" className={BTN_GHOST} onClick={() => { setResult(null); setAmount(''); setCheckout(null); }}>Top up again</button>
          </div>
        </div>
      ) : checkout ? (
        <div className={`${CARD} ${CARD_BG} p-6 max-[560px]:p-4`}>
          <div className="flex items-center justify-between gap-[10px] mb-4 flex-wrap">
            <button type="button" className="inline-flex items-center gap-[5px] text-[12.5px] font-[650] text-muted pt-1 pr-2 pb-1 pl-1 rounded-[8px] mb-[2px] hover:text-[color:var(--ap-ink)] hover:bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)]" onClick={() => { setCheckout(null); setFormError(''); }}><Icon name="arrowLeft" size={16} /> Back</button>
            <span className={`${CHIP_WARN}${CHIP_DOT}`}>Awaiting payment</span>
          </div>
          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(250px,.85fr)] gap-[22px] items-start max-[960px]:grid-cols-1">
            <div>
              <span className="inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full">
                <span className="grid place-items-center flex-none bg-white border border-[#F6EFE8] p-[3px]" style={{ width: 28, height: 28, borderRadius: 9 }}><img src={`/brand/pay/${activeChannel.id}.svg`} alt="" className="w-6 h-6 object-contain block" /></span>
                {activeChannel.label} checkout
              </span>
              <h2 className="text-[clamp(30px,4vw,38px)] font-[770] tracking-[-.04em] mt-2 mb-[6px] tabular-nums max-[560px]:text-[30px]">{peso(checkout.amount)}</h2>
              <p className={SUB}>{activeChannel.sub}. This is a simulated checkout — no real money is collected. Tap “I have paid” below and your payment is confirmed instantly.</p>
              <div className="flex items-center gap-4 flex-wrap mt-4 mb-1 p-4 rounded-[20px] bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,var(--surface,#fff))] border border-[var(--ap-border)] max-[560px]:p-3 max-[560px]:gap-3">
                <div className="relative w-[150px] h-[150px] flex-none rounded-[18px] grid place-items-center text-[#2F1F15] bg-white border border-[var(--ap-border)] shadow-[var(--ap-shadow-sm)] overflow-hidden max-[560px]:w-[124px] max-[560px]:h-[124px]" aria-hidden="true">
                  <Icon name="qr" size={92} />
                  <span className="absolute top-2 left-2 w-[18px] h-[18px] border-[var(--ap-violet)] [border-width:3px_0_0_3px] rounded-tl-[6px]" /><span className="absolute top-2 right-2 w-[18px] h-[18px] border-[var(--ap-violet)] [border-width:3px_3px_0_0] rounded-tr-[6px]" /><span className="absolute bottom-2 left-2 w-[18px] h-[18px] border-[var(--ap-violet)] [border-width:0_0_3px_3px] rounded-bl-[6px]" />
                  <span className="absolute left-[10px] right-[10px] top-3 h-[3px] rounded-full bg-[linear-gradient(90deg,transparent,#CF8F6F_20%,#D5714C_80%,transparent)] shadow-[0_0_12px_rgba(207,143,111,.65)] [animation:ap-scan_2.4s_ease-in-out_infinite] pointer-events-none" />
                </div>
                <div className="flex-1 min-w-[150px] flex flex-col gap-[2px]">
                  <small className="text-[10px] font-[750] uppercase tracking-[.07em] text-muted mt-[6px] first:mt-0">Reference</small>
                  <b className={`${MONO} text-[13.5px] font-bold break-words`}>{checkout.order_id}</b>
                  <small className="text-[10px] font-[750] uppercase tracking-[.07em] text-muted mt-[6px] first:mt-0">Paying for</small>
                  <b className="text-[13.5px] font-bold break-words">Wallet top-up</b>
                  <small className="text-[10px] font-[750] uppercase tracking-[.07em] text-muted mt-[6px] first:mt-0">Payment method</small>
                  <b className="text-[13.5px] font-bold break-words">{activeChannel.label}</b>
                </div>
              </div>
              {formError ? <div className={BANNER_BAD} style={{ marginTop: 14 }}><Icon name="warning" size={17} /><span>{formError}</span></div> : null}
              <div className="flex items-center gap-2 flex-wrap mt-[14px]">
                <button type="button" className={`${BTN_PRIMARY_XL}`} onClick={confirmPayment} disabled={confirming}>
                  {confirming ? <Spinner label="Confirming payment…" small /> : <><Icon name="check" size={17} /> I have paid</>}
                </button>
                <button type="button" className={BTN_GHOST} onClick={cancelPayment} disabled={confirming}>Cancel payment</button>
              </div>
              <p className={MINI_NOTE}>Need help? Visit <Link href="/app/support" className={LINK}>Support</Link> and we’ll walk you through it.</p>
            </div>
            <aside className="p-[18px] rounded-[20px] bg-[color-mix(in_srgb,var(--ap-ink)_3%,var(--surface,#fff))] border border-[var(--ap-border)]">
              <h3 className="flex items-center gap-[6px] text-[14px] font-[720] mb-3"><Icon name="list" size={16} /> Order summary</h3>
              <div className="flex items-baseline justify-between gap-[10px] py-[5px] text-[12.5px] text-muted"><span>Amount</span><b className="text-[color:var(--ap-ink)] font-bold tabular-nums text-right [transition:color_.2s_ease]">{peso(checkout.amount)}</b></div>
              <div className="flex items-baseline justify-between gap-[10px] py-[5px] text-[12.5px] text-muted"><span>Processing fee</span><b className="text-[color:var(--ap-ink)] font-bold tabular-nums text-right [transition:color_.2s_ease]">{peso(0)}</b></div>
              <div className="flex items-baseline justify-between gap-[10px] mt-[6px] pt-[10px] border-t border-dashed border-[var(--ap-border)] py-[5px] text-[color:var(--ap-ink)] text-[13.5px] font-bold"><span>Total due</span><b className="text-[18px] font-[770] tracking-[-.02em] tabular-nums text-right [transition:color_.2s_ease]">{peso(checkout.amount)}</b></div>
              {isPlan && plan ? (
                <div className="flex items-baseline justify-between gap-[10px] py-[5px] text-[12.5px] text-muted"><span>Activate after top-up</span><b className="text-[color:var(--ap-ink)] font-bold text-right [transition:color_.2s_ease]">{plan.name} · {plan.days} days</b></div>
              ) : null}
              <div className={BANNER_INFO} style={{ marginTop: 12 }}>
                <Icon name="shield" size={16} />
                <span>Payments are confirmed in real time. If you close this page, you can resume the pending order from the history below.</span>
              </div>
            </aside>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(270px,.7fr)] gap-4 items-start mb-1 max-[960px]:grid-cols-1">
          <form className={`${CARD} ${CARD_BG} ${CARD_PAD_LG}`} onSubmit={startCheckout} noValidate>
            {isPlan && plan ? (
              <div className="flex items-center gap-3 p-3 rounded-[18px] mb-4 bg-[var(--ap-grad-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)]">
                <div className="w-[84px] h-[84px] rounded-[18px] flex-none grid place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_38%,color-mix(in_srgb,var(--ba)_34%,#fff),color-mix(in_srgb,var(--bb)_18%,var(--surface,#fff)))] border border-[color-mix(in_srgb,var(--ba)_26%,transparent)]" style={{ '--ba': plan.color_a, '--bb': plan.color_b }}>
                  <img src={`/robots/${plan.kind}.svg`} alt="" className="w-[78%] h-[78%] object-contain block" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b className="block text-[15px] font-[730] tracking-[-.015em]">{plan.name} robot</b>
                  <small className="block text-[11.5px] text-muted mt-[2px]">{plan.tier} · works {plan.days} days · {(plan.total_pct / 100).toLocaleString('en-PH')}× total return</small>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                    <span className={CHIP_VIOLET}>Min {peso(plan.min_amount, { decimals: 0 })}</span>
                    <span className={CHIP_OK}>Daily {peso(planDaily)}</span>
                    <span className={CHIP_SKY}>Total {peso(planTotal)}</span>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col gap-[6px] min-w-0" style={{ marginBottom: 14 }}>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="tu-amount">Amount <span className="text-[11.5px] text-muted leading-[1.45]">{peso(minAmt, { decimals: 0 })} – {peso(maxAmt, { decimals: 0 })}</span></label>
                <button type="button" className="border border-[var(--ap-border)] bg-[color-mix(in_srgb,var(--surface,#fff)_72%,transparent)] text-[color:var(--ap-ink)] rounded-full h-7 px-[10px] inline-flex items-center gap-1 text-[10.5px] font-bold cursor-pointer [transition:border-color_.16s_ease,background_.16s_ease,color_.16s_ease] hover:border-[color-mix(in_srgb,var(--ap-violet)_40%,transparent)] hover:text-[color:var(--ap-violet)]" onClick={() => setKeypadOpen((v) => !v)} aria-expanded={keypadOpen}>
                  <Icon name={keypadOpen ? 'chevronDown' : 'apps'} size={13} /> {keypadOpen ? 'Hide keypad' : 'Use keypad'}
                </button>
              </div>
              <div className="flex items-center gap-[6px] h-[52px] px-[14px] rounded-[15px] border border-[var(--ap-border)] bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)]">
                <span className="text-[18px] font-bold text-muted">₱</span>
                <input
                  id="tu-amount" inputMode="numeric" autoComplete="off" placeholder="0"
                  className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[color:var(--ap-ink)] text-[22px] font-[750] tracking-[-.02em] tabular-nums"
                  value={amount} onFocus={(e) => { if (replaceRef.current) e.currentTarget.select(); }}
                  onChange={(e) => {
                    let clean = normalizeAmount(e.target.value);
                    if (replaceRef.current) {
                      const prev = String(amount);
                      if (prev && clean.length > prev.length && clean.startsWith(prev)) clean = clean.slice(prev.length);
                      replaceRef.current = false;
                    }
                    setFormError('');
                    setAmount(clean);
                  }}
                  aria-label="Amount to top up"
                />
              </div>
              <div className="flex flex-wrap gap-[6px] mt-1">
                {presets.map((v) => (
                  <button key={v} type="button" className={amt === v ? AMT_PRESET_ON : AMT_PRESET_OFF} onClick={() => pickAmount(v)}>{peso(v, { decimals: 0 })}</button>
                ))}
              </div>
              {keypadOpen ? (
                <div className="grid grid-cols-3 gap-[7px] mt-[9px] p-[9px] rounded-[18px] bg-[color-mix(in_srgb,var(--ap-ink)_3%,var(--surface,#fff))] border border-[var(--ap-border)] [animation:ap-pop-in_.26s_cubic-bezier(.16,1,.3,1)_both]" role="group" aria-label="Amount keypad">
                  {KEYPAD.map((k) => (
                    <button
                      key={k} type="button"
                      className={`relative overflow-hidden h-10 rounded-[12px] border border-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)] bg-[var(--surface,#fff)] cursor-pointer grid place-items-center [transition:background_.14s_ease,transform_.12s_ease,border-color_.14s_ease] shadow-[0_2px_0_color-mix(in_srgb,var(--ap-ink)_8%,transparent)] hover:bg-[color-mix(in_srgb,var(--ap-violet)_7%,var(--surface,#fff))] hover:border-[color-mix(in_srgb,var(--ap-violet)_30%,transparent)] active:[transform:translateY(1px)] active:shadow-none ${k === 'back' || k === '00' ? 'text-[11px] font-[680] text-muted' : 'text-[15px] font-[720] text-[color:var(--ap-ink)]'}${k === '0' ? ' col-span-1' : ''}`}
                      onClick={() => pressKey(k)}
                      aria-label={k === 'back' ? 'Backspace' : k}
                    >
                      {k === 'back' ? <Icon name="backspace" size={18} /> : k}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-[6px] min-w-0" style={{ marginBottom: 14 }}>
              <label className="flex items-center justify-between gap-2 text-[12px] font-bold text-muted tracking-[.01em]">Payment method <span className="text-[11.5px] text-muted leading-[1.45]">All methods confirm instantly</span></label>
              <div className="grid grid-cols-4 gap-2 mb-[10px] max-[480px]:gap-[6px]" role="radiogroup" aria-label="Payment method">
                {CHANNELS.map((c) => (
                  <button
                    key={c.id} type="button" role="radio" aria-checked={channel === c.id}
                    className={`relative overflow-hidden flex flex-col items-center gap-[5px] pt-[9px] px-1 pb-2 rounded-[18px] text-[color:var(--ap-ink)] text-[10.5px] font-bold cursor-pointer [transition:transform_.16s_ease,border-color_.16s_ease,box-shadow_.16s_ease,background_.16s_ease] active:[transform:scale(.97)] max-[480px]:pt-[7px] max-[480px]:px-[2px] max-[480px]:pb-[7px] max-[480px]:rounded-[15px] max-[480px]:text-[10px] ${channel === c.id ? 'border-[1.5px] border-[var(--ap-violet)] bg-[color-mix(in_srgb,var(--ap-violet)_7%,var(--surface,#fff))] shadow-[0_0_0_3px_var(--ap-violet-soft)] [transform:translateY(-2px)]' : 'border-[1.5px] border-[var(--ap-border)] bg-[color-mix(in_srgb,var(--surface,#fff)_75%,transparent)] hover:[transform:translateY(-2px)] hover:border-[color-mix(in_srgb,var(--ap-violet)_35%,transparent)]'}`}
                    onClick={() => setChannel(c.id)}
                  >
                    <span className={`relative w-11 h-11 rounded-full grid place-items-center bg-white overflow-hidden max-[480px]:w-[38px] max-[480px]:h-[38px] ${channel === c.id ? 'border border-[var(--ap-violet)] shadow-[0_0_0_2px_var(--ap-violet),0_8px_16px_-8px_rgba(219,133,101,.5)]' : 'border border-[#F4EBE4] shadow-[0_6px_12px_-8px_rgba(46,30,20,.3)]'}`}>
                      <img src={`/brand/pay/${c.id}.svg`} alt="" className="w-[30px] h-[30px] object-contain block" />
                      {channel === c.id ? <span className="absolute -right-[2px] -top-[2px] w-[17px] h-[17px] rounded-full bg-[var(--ap-violet)] text-white grid place-items-center border-2 border-[var(--surface,#fff)] [animation:ap-pop_.25s_cubic-bezier(.16,1.4,.3,1)_both]"><Icon name="check" size={10} /></span> : null}
                    </span>
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
              <p className={MINI_NOTE}><Icon name={CHANNELS.find((c) => c.id === channel)?.icon || 'phone'} size={13} style={{ verticalAlign: -2 }} /> {CHANNELS.find((c) => c.id === channel)?.sub} — GCash, QR Ph, Maya and GoTyme all confirm instantly in this demo.</p>
            </div>

            {formError ? <div className={BANNER_BAD} style={{ marginBottom: 12 }}><Icon name="warning" size={17} /><span>{formError}</span></div> : null}

            <button type="submit" className={`${BTN_PRIMARY_XL}${SUBMIT_BLOCK}`} disabled={busy}>
              {busy ? <Spinner label="Preparing checkout…" small /> : <>Continue to pay {amt > 0 ? peso(amt) : ''} <Icon name="arrowRight" size={16} /></>}
            </button>
          </form>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className={`${CARD} ${CARD_BG} ${CARD_PAD_LG}`}>
              <div className={CARD_H}><h3 className={CARD_H3}><Icon name="wallet" size={17} /> Wallet</h3><small className={CARD_H_SMALL}>Current balance</small></div>
              <AnimatedNumber as="div" className="relative z-[1] text-[clamp(32px,3.6vw,42px)] font-[760] tracking-[-.045em] mt-[14px] mr-0 mb-1 ml-0 tabular-nums" value={balance} format={(n) => peso(n)} duration={760} style={{ color: 'var(--ap-ink)', fontSize: 34, margin: '0 0 10px' }} />
              <div className={LIST}>
                <div className={ROW}>
                  <span className={ROW_IC_SKY}><Icon name="topup" size={17} /></span>
                  <span className={ROW_TX}><b className={ROW_TX_B}>Instant credit</b><small className={ROW_TX_SMALL}>Wallet updates as soon as payment is confirmed</small></span>
                </div>
                <div className={ROW}>
                  <span className={ROW_IC_MINT}><Icon name="shield" size={17} /></span>
                  <span className={ROW_TX}><b className={ROW_TX_B}>Secure checkout</b><small className={ROW_TX_SMALL}>Simulated payment — no real charge is made</small></span>
                </div>
                <div className={ROW}>
                  <span className={ROW_IC_VIOLET}><Icon name="bot" size={17} /></span>
                  <span className={ROW_TX}><b className={ROW_TX_B}>Wallet top-up only</b><small className={ROW_TX_SMALL}>Funds stay in your wallet until you activate a robot</small></span>
                </div>
              </div>
            </div>

            {!isPlan ? (
              <div className={`${CARD} ${CARD_BG} ${CARD_PAD_LG}`}>
                <div className={CARD_H}><h3 className={CARD_H3}><Icon name="bot" size={17} /> Want a robot instead?</h3></div>
                <p className={MINI_NOTE} style={{ marginBottom: 12 }}>Choose a robot from the showroom, then activate it from your wallet balance whenever you’re ready.</p>
                <Link href="/app/bots" className={`${BTN_SOFT}${SUBMIT_BLOCK}`}>Browse robots <Icon name="arrowRight" size={14} /></Link>
              </div>
            ) : (
              <div className={`${CARD} ${CARD_TINT_BG} ${CARD_PAD_LG}`}>
                <div className={CARD_H}><h3 className={CARD_H3}><Icon name="info" size={17} /> Good to know</h3></div>
                <p className={MINI_NOTE}>Your {plan?.name} robot needs at least {peso(plan?.min_amount || 0, { decimals: 0 })} in usable wallet balance to activate. It pays {peso(planDaily)} daily into your wallet for {plan?.days} days, and your top-up stays in your wallet until you activate it.</p>
              </div>
            )}
          </aside>
        </div>
      )}

      <div className={SECTION_HEAD}>
        <h2 className={SECTION_H2}><Icon name="history" size={18} /> Top-up history</h2>
        <small style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>{deposits.length ? `${deposits.length} order${deposits.length === 1 ? '' : 's'}` : ''}</small>
      </div>
      <div className={`${CARD} ${CARD_BG}${CARD_PAD}`}>
        {history.error ? <ErrorBox message={history.error} onRetry={history.reload} /> : null}
        {deposits.length ? (
          <div className={LIST}>
            {deposits.slice(0, 12).map((d) => {
              const ch = CHANNELS.find((c) => c.id === d.channel);
              return (
                <div key={d.id} className={ROW}>
                  <span className={d.status === 'credited' ? ROW_IC_MINT : d.status === 'failed' ? ROW_IC_ROSE : ROW_IC_GOLD}>
                    <Icon name={ch?.icon || 'topup'} size={17} />
                  </span>
                  <span className={ROW_TX}>
                    <b className={ROW_TX_B}>{depositLabel(d)}</b>
                    <small className={ROW_TX_SMALL}>{ch?.label || d.channel} · <span className={MONO}>{d.order_id}</span> · {fmtDateTime(d.created_at)}</small>
                  </span>
                  <span className={ROW_AMT}>
                    <b className={ROW_AMT_B}>{d.status === 'credited' ? '+' : ''}{peso(d.amount)}</b>
                    <small className={ROW_AMT_SMALL}><span className={`${d.status === 'credited' ? CHIP_OK : d.status === 'failed' ? CHIP_BAD : d.status === 'pending' ? CHIP_WARN : CHIP_SLATE}`} style={{ height: 20, fontSize: 10 }}>{d.status === 'credited' ? 'Paid' : d.status === 'failed' ? 'Cancelled' : 'Pending'}</span></small>
                  </span>
                  {d.status === 'pending' ? (
                    <button type="button" className={BTN_SOFT_SM} onClick={() => resumePayment(d)}>Resume</button>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-[7px] px-5 py-9" style={{ padding: '26px 16px' }}>
            <span className="w-14 h-14 rounded-[18px] grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-grad-soft)] mb-1"><Icon name="topup" size={26} /></span>
            <b className="text-[15px] font-bold">No top-ups yet</b>
            <p className="text-[12.5px] text-muted max-w-[360px] leading-[1.55]">Your top-up and robot hire payments will show up here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TopupPage() {
  const isMobile = useIsMobile();
  return (
    <Suspense fallback={<EmotradexLoader />}>
      {isMobile ? <TopupMobile /> : <TopupClient />}
    </Suspense>
  );
}
