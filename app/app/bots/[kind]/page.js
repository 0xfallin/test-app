'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Icon from '../../../../components/icons.js';
import Robot from '../../../../components/Robot.js';
import { useApi, api, toast, publishBalance, celebrate, ErrorBox, PageHead } from '../../../../components/ui.js';
import BotDetailSkeleton from '../../../../components/BotDetailSkeleton.js';
import { peso } from '../../../../lib/format.js';
import { ROBOT_META } from '../../../../lib/catalog.js';
import useIsMobile from '../../../../components/useIsMobile.js';
import BotDetailMobile from '../../../../components/mobile/BotDetailMobile.js';

const BTN_PRIMARY = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-transparent [background:var(--ap-grad)] text-[#1A110B] dark:text-[#150D09] text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:[transform:translateY(-1px)] hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease]`;
const BTN_PRIMARY_XL = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[50px] px-[24px] rounded-full border border-transparent [background:var(--ap-grad)] text-[#1A110B] dark:text-[#150D09] text-[15px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:[transform:translateY(-1px)] hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease]`;
const BTN_PRIMARY_XL_BLOCK = `${BTN_PRIMARY_XL} w-full`;
const BTN_GHOST = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-transparent text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease]`;
const BTN_GHOST_BLOCK = `${BTN_GHOST} w-full`;

const CHIP_BASE = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_VIOLET = `${CHIP_BASE} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]`;
const CHIP_OK = `${CHIP_BASE} bg-[var(--ap-green-soft)] text-green`;
const CHIP_SKY_DOT = `${CHIP_BASE} bg-[var(--ap-sky-soft)] text-sky before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current`;

const CARD_LG = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm p-[24px] max-[560px]:p-[16px] [transition:box-shadow_.22s_ease]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;
const SECTION_HEAD = `flex items-center justify-between gap-3 mt-[22px] mb-[12px] flex-wrap [&_h2]:text-[17px] [&_h2]:font-[720] [&_h2]:tracking-[-.02em] [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2 [&_h3]:text-[17px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-2`;
const TABLE_WRAP = `overflow-x-auto rounded-[16px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_76%,transparent)]`;
const TABLE = `w-full border-collapse text-[12.5px] [&_th]:text-left [&_th]:p-[11px_14px] [&_th]:text-[10.5px] [&_th]:font-[750] [&_th]:uppercase [&_th]:tracking-[.06em] [&_th]:text-dim [&_th]:bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] [&_th]:whitespace-nowrap [&_th]:border-b [&_th]:border-line [&_td]:p-[12px_14px] [&_td]:border-b [&_td]:border-[color-mix(in_srgb,var(--ap-border)_68%,transparent)] [&_td]:align-middle [&_tr:last-child_td]:border-b-0 [&_tbody_tr:hover_td]:bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,transparent)] [&_.r]:text-right [&_.strong]:font-[700] [&_.strong]:text-ink [&_.muted]:text-muted [&_.muted]:text-[11.5px] [&_.mono]:font-mono [&_.mono]:text-[11.5px]`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const FIELD = `flex flex-col gap-[6px] min-w-0 [&>label]:flex [&>label]:items-center [&>label]:justify-between [&>label]:gap-2 [&>label]:text-[12px] [&>label]:font-[700] [&>label]:text-muted [&>label]:tracking-[.01em]`;
const HINT = `text-[11.5px] text-muted leading-[1.45]`;
const CALC_AMT = `flex items-center gap-[6px] h-[52px] px-[14px] rounded-[15px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] [&>span]:text-[18px] [&>span]:font-[700] [&>span]:text-muted [&_input]:flex-1 [&_input]:min-w-0 [&_input]:border-0 [&_input]:outline-0 [&_input]:bg-transparent [&_input]:text-ink [&_input]:text-[22px] [&_input]:font-[750] [&_input]:tracking-[-.02em] [&_input]:tabular-nums`;
const BANNER_INFO = `flex items-start gap-[10px] px-[14px] py-[12px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border bg-[var(--ap-sky-soft)] text-[color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)] [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_BAD = `flex items-start gap-[10px] px-[14px] py-[12px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)] [&_svg]:flex-none [&_svg]:mt-px`;

export default function BotDetailPage() {
  const params = useParams();
  const router = useRouter();
  const kind = String(params?.kind || '').toLowerCase();
  const { data, loading, error, reload } = useApi('/api/bots');
  const isMobile = useIsMobile();
  const plan = (data?.plans || []).find((p) => p.kind === kind);
  const [amount, setAmount] = useState('');
  const amountReplaceRef = useRef(false);
  const payingRef = useRef(false);
  const [walletOverride, setWalletOverride] = useState(null);
  const [payingWhere, setPayingWhere] = useState(null);
  const [payError, setPayError] = useState(null);
  const paying = payingWhere != null;

  useEffect(() => {
    if (plan && amount === '') {
      amountReplaceRef.current = true;
      setAmount(String(plan.min_amount));
    }
  }, [plan, amount]);

  const rangeMax = useMemo(() => {
    if (!plan) return 50000;
    return Math.min(plan.max_amount, Math.max(plan.min_amount * 20, 20000));
  }, [plan]);

  if (loading && !data) return <BotDetailSkeleton />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!plan) {
    return (
      <div>
        <PageHead back={{ href: '/app/bots', label: 'Back to robots' }} title="Robot not found" sub="That robot isn’t in the showroom right now." />
        <Link href="/app/bots" className={BTN_PRIMARY}><Icon name="arrowLeft" size={15} /> Browse robots</Link>
      </div>
    );
  }

  if (isMobile) {
    return <BotDetailMobile plan={plan} plans={data?.plans || []} balance={Number(data?.balance || 0)} minDeposit={Number(data?.settings?.min_deposit || 100)} />;
  }

  const meta = ROBOT_META[plan.kind] || ROBOT_META.nova;
  const amt = Math.max(plan.min_amount, Number(amount) || 0);
  const daily = plan.min_amount > 0 ? (amt * plan.total_pct) / (plan.days * 100) : 0;
  const totalReturn = (amt * plan.total_pct) / 100;
  const displayAmt = Number.isFinite(amt) ? amt : plan.min_amount;
  const ctaAmt = Math.min(plan.max_amount, Math.max(plan.min_amount, Number(displayAmt) || plan.min_amount));
  const walletBalance = walletOverride ?? Number(data?.balance || 0);
  const minDeposit = Number(data?.settings?.min_deposit || 100);
  const shortfall = Math.max(0, Math.ceil(ctaAmt - walletBalance));
  const topupAmt = Math.max(shortfall, minDeposit);
  const canPayFromWallet = walletBalance >= ctaAmt;
  const ctaHref = `/app/topup?plan=${plan.id}&amount=${topupAmt}`;
  const milestones = [1, 30, 100, plan.days].map((d) => ({
    day: d,
    label: d === 1 ? 'Day 1' : d === plan.days ? 'Day 200 · run complete' : `Day ${d}`,
    daily,
    cumulative: daily * d,
  }));

  async function buyFromWallet(where) {
    if (payingRef.current) return;
    if (walletBalance < ctaAmt) return;
    const planName = plan.name;
    const planId = plan.id;
    const amountToBuy = ctaAmt;
    payingRef.current = true;
    setPayingWhere(where);
    setPayError(null);
    try {
      const res = await api('/api/positions/buy', {
        method: 'POST',
        body: { planId, amount: amountToBuy },
      });
      if (res?.balance != null) {
        setWalletOverride(Number(res.balance));
        publishBalance(res.balance);
      }
      celebrate({ coins: true, count: 100 });
      toast(`${planName} robot hired from your wallet!`);
      payingRef.current = false;
      setPayingWhere(null);
      router.push(`/app/positions/${res.position.id}`);
    } catch (err) {
      if (err?.code === 'insufficient') {
        try {
          const fresh = await api('/api/bots');
          if (fresh?.balance != null) {
            setWalletOverride(Number(fresh.balance));
            publishBalance(fresh.balance);
          }
        } catch {}
      }
      setPayError({ where, message: err?.message || 'Could not hire this robot from your wallet. Please try again.' });
      payingRef.current = false;
      setPayingWhere(null);
    }
  }

  function onAmountChange(v) {
    let clean = String(v).replace(/[^\d.]/g, '');
    if (amountReplaceRef.current) {
      const prev = String(amount);
      if (prev && clean.length > prev.length && clean.startsWith(prev)) clean = clean.slice(prev.length);
      amountReplaceRef.current = false;
    }
    setPayError(null);
    setAmount(clean);
  }
  function onAmountFocus(e) {
    if (amountReplaceRef.current) e.currentTarget.select();
  }
  function onBlur() {
    amountReplaceRef.current = false;
    let n = Number(amount);
    if (!Number.isFinite(n) || n < plan.min_amount) n = plan.min_amount;
    if (n > plan.max_amount) n = plan.max_amount;
    setAmount(String(Math.round(n)));
  }

  return (
    <div style={{ '--ba': plan.color_a || meta.a, '--bb': plan.color_b || meta.b }}>
      <PageHead back={{ href: '/app/bots', label: 'All robots' }} eyebrow={plan.tier} title={`${plan.name} robot`} sub={plan.tagline} />

      <div className="relative overflow-hidden grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-5 items-center p-[28px] rounded-[28px] mb-4 [background:radial-gradient(80%_100%_at_22%_40%,color-mix(in_srgb,var(--ba,#D2663E)_26%,transparent),transparent_62%),radial-gradient(70%_90%_at_100%_100%,color-mix(in_srgb,var(--bb,#CF8F6F)_20%,transparent),transparent_60%),var(--ap-card-bg)] border border-line shadow-sm max-[960px]:grid-cols-1 max-[960px]:p-[18px]">
        <div className="relative min-h-[300px] max-[960px]:min-h-[250px] grid place-items-center rounded-[22px] [background:radial-gradient(circle_at_50%_55%,color-mix(in_srgb,var(--ba,#D2663E)_30%,transparent),transparent_66%),color-mix(in_srgb,var(--surface,#fff)_55%,transparent)] border border-[color-mix(in_srgb,var(--ba,#D2663E)_22%,transparent)] overflow-hidden before:content-[''] before:absolute before:w-[250px] before:h-[250px] before:rounded-full before:border before:border-dashed before:border-[color-mix(in_srgb,var(--bb,#CF8F6F)_38%,transparent)] [&_.rb-wrap]:relative [&_.rb-wrap]:z-[1] [&_.rb-wrap]:drop-shadow-[0_22px_22px_color-mix(in_srgb,var(--bb,#CF8F6F)_32%,transparent)] max-[560px]:[&_.rb-wrap]:w-[170px]! max-[560px]:[&_.rb-wrap]:h-[184px]!">
          <Robot kind={plan.kind} size={210} hover glow={meta.glow} style={{ width: 210, height: 227.5 }} />
        </div>
        <div className="flex flex-col items-start gap-[10px] [&_h2]:text-[clamp(28px,3.6vw,40px)] [&_h2]:leading-[1.05] [&_h2]:font-[770] [&_h2]:tracking-[-.04em] [&_p]:text-[13.5px] [&_p]:leading-[1.6] [&_p]:text-muted">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={CHIP_VIOLET}><Icon name="star" size={12} /> Level {plan.level}</span>
            <span className={CHIP_OK}>{plan.tier}</span>
            <span className={CHIP_SKY_DOT}>Available</span>
          </div>
          <h2>{plan.name}</h2>
          <p>{plan.blurb} It runs for {plan.days} days, pays out every day, and the activation price is not returned.</p>
          <div className="flex items-baseline gap-2 mt-1 flex-wrap [&_b]:text-[30px] [&_b]:font-[770] [&_b]:tracking-[-.035em] [&_b]:tabular-nums [&_span]:text-[12px] [&_span]:text-muted">
            <b>{peso(plan.min_amount, { decimals: 0 })}</b>
            <span>minimum to hire · up to {peso(plan.max_amount, { decimals: 0 })}</span>
          </div>
          <div className="flex gap-2 flex-wrap mt-[6px]">
            {canPayFromWallet ? (
              <button
                type="button"
                className={BTN_PRIMARY_XL}
                onClick={() => buyFromWallet('hero')}
                aria-busy={paying || undefined}
                aria-disabled={paying || undefined}
              >
                {payingWhere === 'hero' ? `Activating ${plan.name}…` : <>Activate {plan.name} <Icon name="arrowRight" size={16} /></>}
              </button>
            ) : (
              <Link href={ctaHref} className={BTN_PRIMARY_XL}>Activate {plan.name} <Icon name="arrowRight" size={16} /></Link>
            )}
            <Link href="/app/positions" className={BTN_GHOST}>My fleet</Link>
          </div>
          {payError?.where === 'hero' ? <div className={BANNER_BAD} role="alert" style={{ marginTop: 10, maxWidth: 560 }}><Icon name="warning" size={17} /><span>{payError.message}</span></div> : null}
          <span className={MINI_NOTE}>Wallet balance: {peso(walletBalance)} · {canPayFromWallet ? 'Enough in your wallet to hire instantly.' : 'Top up or pay via GCash, QR Ph, Maya or GoTyme on the next step.'}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4 max-[960px]:grid-cols-2">
        <div className="p-[15px_16px] rounded-[18px] bg-[var(--ap-card-bg)] border border-line flex flex-col gap-[3px] min-w-0 [&_small]:text-[10.5px] [&_small]:font-[700] [&_small]:uppercase [&_small]:tracking-[.05em] [&_small]:text-muted [&_b]:text-[19px] [&_b]:font-[750] [&_b]:tracking-[-.025em] [&_b]:tabular-nums [&_b]:whitespace-nowrap [&_span]:text-[11px] [&_span]:text-muted"><small>Minimum hire</small><b>{peso(plan.min_amount, { decimals: 0 })}</b><span>{plan.min_amount.toLocaleString('en-PH')} principal</span></div>
        <div className="p-[15px_16px] rounded-[18px] bg-[var(--ap-card-bg)] border border-line flex flex-col gap-[3px] min-w-0 [&_small]:text-[10.5px] [&_small]:font-[700] [&_small]:uppercase [&_small]:tracking-[.05em] [&_small]:text-muted [&_b]:text-[19px] [&_b]:font-[750] [&_b]:tracking-[-.025em] [&_b]:tabular-nums [&_b]:whitespace-nowrap [&_span]:text-[11px] [&_span]:text-muted"><small>Daily output</small><b>{peso(plan.daily_min)}</b><span>at minimum hire</span></div>
        <div className="p-[15px_16px] rounded-[18px] bg-[var(--ap-card-bg)] border border-line flex flex-col gap-[3px] min-w-0 [&_small]:text-[10.5px] [&_small]:font-[700] [&_small]:uppercase [&_small]:tracking-[.05em] [&_small]:text-muted [&_b]:text-[19px] [&_b]:font-[750] [&_b]:tracking-[-.025em] [&_b]:tabular-nums [&_b]:whitespace-nowrap [&_span]:text-[11px] [&_span]:text-muted"><small>Total output</small><b>{(plan.total_pct / 100).toLocaleString('en-PH')}×</b><span>{plan.total_pct.toLocaleString('en-PH')}% over the term</span></div>
        <div className="p-[15px_16px] rounded-[18px] bg-[var(--ap-card-bg)] border border-line flex flex-col gap-[3px] min-w-0 [&_small]:text-[10.5px] [&_small]:font-[700] [&_small]:uppercase [&_small]:tracking-[.05em] [&_small]:text-muted [&_b]:text-[19px] [&_b]:font-[750] [&_b]:tracking-[-.025em] [&_b]:tabular-nums [&_b]:whitespace-nowrap [&_span]:text-[11px] [&_span]:text-muted"><small>Working days</small><b>{plan.days} days</b><span>daily payouts for the full run</span></div>
      </div>

      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] gap-4 max-[960px]:grid-cols-1">
        <div className={CARD_LG}>
          <div className={CARD_H}><h3><Icon name="list" size={18} /> How {plan.name} works</h3></div>
          <div className="flex flex-col gap-3">
            <div className="flex gap-3 items-start [&_b]:block [&_b]:text-[13.5px] [&_b]:font-[680] [&_b]:mb-[2px] [&_p]:text-[12px] [&_p]:leading-[1.5] [&_p]:text-muted">
              <span className="w-[30px] h-[30px] rounded-[10px] grid place-items-center flex-none text-[12px] font-[750] text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]">1</span>
              <div><b>Hire your robot</b><p>Pick how much principal to put in — from {peso(plan.min_amount, { decimals: 0 })} up to {peso(plan.max_amount, { decimals: 0 })}. Top up or use your wallet balance.</p></div>
            </div>
            <div className="flex gap-3 items-start [&_b]:block [&_b]:text-[13.5px] [&_b]:font-[680] [&_b]:mb-[2px] [&_p]:text-[12px] [&_p]:leading-[1.5] [&_p]:text-muted">
              <span className="w-[30px] h-[30px] rounded-[10px] grid place-items-center flex-none text-[12px] font-[750] text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]">2</span>
              <div><b>Collect daily output</b><p>Every 24 hours, {peso(plan.daily_min)} per {peso(plan.min_amount, { decimals: 0 })} hired lands in your wallet. You can withdraw anytime once you reach the minimum payout.</p></div>
            </div>
            <div className="flex gap-3 items-start [&_b]:block [&_b]:text-[13.5px] [&_b]:font-[680] [&_b]:mb-[2px] [&_p]:text-[12px] [&_p]:leading-[1.5] [&_p]:text-muted">
              <span className="w-[30px] h-[30px] rounded-[10px] grid place-items-center flex-none text-[12px] font-[750] text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]">3</span>
              <div><b>Finish the run</b><p>After {plan.days} days, the run ends. Daily payouts are the whole return — the activation price is not returned.</p></div>
            </div>
          </div>

          <div className={SECTION_HEAD} style={{ marginBottom: 8 }}><h3 style={{ fontSize: 14.5 }}><Icon name="trend" size={16} /> Payout milestones</h3></div>
          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead><tr><th>Milestone</th><th className="r">Daily output</th><th className="r">Total in wallet</th></tr></thead>
              <tbody>
                {milestones.map((m) => (
                  <tr key={m.day}>
                    <td className="strong">{m.label}</td>
                    <td className="r">{peso(m.daily)}</td>
                    <td className="r strong">{peso(m.cumulative)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={MINI_NOTE} style={{ marginTop: 10 }}>Example based on {peso(displayAmt, { decimals: 0 })} principal. Actual daily output scales proportionally with your hire amount.</p>
        </div>

        <div className={CARD_LG}>
          <div className={CARD_H}><h3><Icon name="cash" size={18} /> Earnings calculator</h3></div>
          <div className="flex flex-col gap-3">
            <div className={FIELD}>
              <label htmlFor="calc-amt">Your principal <span className={HINT}>Min {peso(plan.min_amount, { decimals: 0 })}</span></label>
              <div className={CALC_AMT}>
                <span>₱</span>
                <input id="calc-amt" inputMode="numeric" value={amount} onChange={(e) => onAmountChange(e.target.value)} onFocus={onAmountFocus} onBlur={onBlur} aria-label="Principal amount" />
              </div>
            </div>
            <input className="w-full accent-[var(--ap-violet)]" type="range" min={plan.min_amount} max={rangeMax} step={Math.max(50, Math.round(plan.min_amount / 10 / 50) * 50)} value={Math.min(rangeMax, Math.max(plan.min_amount, displayAmt))} onChange={(e) => { amountReplaceRef.current = false; setPayError(null); setAmount(e.target.value); }} aria-label="Choose principal amount" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ap-muted)', fontWeight: 600 }}>
              <span>{peso(plan.min_amount, { decimals: 0 })}</span><span>{peso(rangeMax, { decimals: 0 })}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 [&>div]:p-[11px_12px] [&>div]:rounded-[14px] [&>div]:bg-[var(--ap-grad-soft)] [&_small]:block [&_small]:text-[10.5px] [&_small]:font-[650] [&_small]:text-muted [&_small]:mb-[2px] [&_b]:text-[17px] [&_b]:font-[760] [&_b]:tracking-[-.02em] [&_b]:tabular-nums">
              <div><small>Daily output</small><b>{peso(daily)}</b></div>
              <div><small>Weekly output</small><b>{peso(daily * 7)}</b></div>
              <div><small>Monthly output</small><b>{peso(daily * 30)}</b></div>
              <div><small>Total output</small><b>{peso(totalReturn)}</b></div>
            </div>
            <div className={BANNER_INFO}>
              <Icon name="info" size={16} />
              <span>Over {plan.days} days you receive <b>{peso(totalReturn)}</b> in daily output on a {peso(displayAmt)} hire. The activation price is not returned.</span>
            </div>
            {canPayFromWallet ? (
              <button
                type="button"
                className={BTN_PRIMARY_XL_BLOCK}
                onClick={() => buyFromWallet('calc')}
                aria-busy={paying || undefined}
                aria-disabled={paying || undefined}
              >
                {payingWhere === 'calc' ? `Hiring ${plan.name}…` : <>Hire {plan.name} with {peso(ctaAmt, { decimals: 0 })} <Icon name="arrowRight" size={16} /></>}
              </button>
            ) : (
              <Link href={ctaHref} className={BTN_PRIMARY_XL_BLOCK}>Hire {plan.name} with {peso(ctaAmt, { decimals: 0 })} <Icon name="arrowRight" size={16} /></Link>
            )}
            <Link href="/app/topup" className={BTN_GHOST_BLOCK}>Top up wallet instead</Link>
            {payError?.where === 'calc' ? <div className={BANNER_BAD} role="alert"><Icon name="warning" size={17} /><span>{payError.message}</span></div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
