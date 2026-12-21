'use client';

import { useEffect, useMemo, useState } from 'react';
import Icon from '../../../components/icons.js';
import { Spinner } from '../../../components/ui.js';
import { peso } from '../../../lib/format.js';
import { cn } from '../../../lib/utils.js';

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_PRIMARY = 'border-transparent text-[#1A110B] dark:text-[#150D09] bg-[image:var(--ap-grad)] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:-translate-y-px hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';
const BTN_GHOST = 'border-line bg-transparent text-ink hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';
const BTN_XL = 'h-[50px] px-6 text-[15px]';

const CARD = 'relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] [box-shadow:var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';
const CARD_LG = 'p-6 [@media(max-width:560px)]:p-4';
const CARD_H = 'flex items-center justify-between gap-[10px] mb-[14px]';
const CARD_H_H3 = 'text-[15.5px] font-[720] tracking-[-.02em] flex items-center gap-[7px] [&_svg]:text-[var(--ap-violet)]';
const CARD_H_SMALL = 'text-[11.5px] text-muted font-[550]';

const CHIP = 'inline-flex items-center gap-[5px] h-6 px-[9px] rounded-full text-[11px] font-bold tracking-[.01em] whitespace-nowrap bg-[var(--ap-slate-soft)] text-muted border border-transparent';
const CHIP_OK = 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]';

const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const HEAD = 'flex items-end justify-between gap-[14px] flex-wrap mb-[18px] [@media(max-width:720px)]:items-start';
const HEAD_ACTS = 'flex items-center gap-[6px] flex-wrap [@media(max-width:720px)]:w-full';

const FIELD = 'flex flex-col gap-[6px] min-w-0';
const LABEL = 'flex items-center justify-between gap-2 text-[12px] font-bold text-muted tracking-[.01em]';
const HINT = 'text-[11.5px] text-muted leading-[1.45]';
const INPUT = 'w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-[color:var(--dim,#B78E80)] placeholder:font-[450] focus:border-[var(--ap-violet)] focus:[box-shadow:0_0_0_3px_var(--ap-violet-soft)] focus:outline-none';
const TEXTAREA = 'w-full min-h-[96px] px-[14px] py-3 rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] leading-[1.5] resize-y outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-[color:var(--dim,#B78E80)] placeholder:font-[450] focus:border-[var(--ap-violet)] focus:[box-shadow:0_0_0_3px_var(--ap-violet-soft)] focus:outline-none';
const MINI_INPUT = 'h-[38px] px-[10px] text-[12.5px] rounded-[10px]';
const NUM_WRAP = 'flex items-center gap-[6px] h-[46px] px-3 rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] [transition:border-color_.15s,box-shadow_.15s] focus-within:border-[color-mix(in_srgb,var(--ap-violet)_55%,transparent)] focus-within:[box-shadow:0_0_0_4px_var(--ap-violet-soft)]';
const NUM_AFFIX = 'text-[12.5px] font-bold text-muted flex-none';
const NUM_INPUT = 'flex-1 min-w-0 border-0 outline-none bg-transparent text-ink text-[14px] font-semibold tabular-nums';

const TOGGLE = 'flex items-center gap-[10px] px-3 py-[11px] rounded-[15px] border border-line bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,var(--surface,#fff))] cursor-pointer [transition:border-color_.15s] hover:border-[color-mix(in_srgb,var(--ap-ink)_20%,transparent)] focus-within:[outline:2px_solid_color-mix(in_srgb,var(--ap-violet)_60%,transparent)] focus-within:outline-offset-2';
const TOGGLE_TRACK = 'relative w-[42px] h-[24px] rounded-full flex-none bg-[color-mix(in_srgb,var(--ap-ink)_16%,transparent)] [transition:background_.18s]';
const TOGGLE_TRACK_ON = {
  '': 'bg-[linear-gradient(135deg,#D16239,#CF8F6F)]',
  warn: 'bg-[linear-gradient(135deg,#F2CE8E,#E6A23C)]',
  bad: 'bg-[linear-gradient(135deg,#E87070,#E05B5B)]',
};
const TOGGLE_KNOB = 'absolute left-[3px] top-[3px] w-[18px] h-[18px] rounded-full bg-white [box-shadow:0_2px_5px_rgba(34,22,16,.28)] [transition:transform_.18s]';

const FIELDS_3 = 'grid grid-cols-3 gap-3 [@media(max-width:1180px)]:grid-cols-2 [@media(max-width:720px)]:grid-cols-1';
const ROWS = 'flex flex-col gap-[6px]';
const ROW_HEAD = 'grid gap-2 items-center px-[2px] text-[10px] font-[750] uppercase tracking-[.06em] text-[color:var(--dim,#AF8170)]';
const ROW_GRID = 'grid gap-2 items-center';
const COLS_PRIZE = '[grid-template-columns:1.4fr_1fr_1fr_38px] [@media(max-width:560px)]:[grid-template-columns:1.2fr_1fr_1fr_34px]';
const COLS_TIER = '[grid-template-columns:.6fr_1.5fr_1.2fr_38px] [@media(max-width:560px)]:[grid-template-columns:.55fr_1.3fr_1fr_34px]';
const ROW_ICON_BTN = 'w-[38px] h-[38px] rounded-[10px] px-0 [@media(max-width:560px)]:w-[34px] [@media(max-width:560px)]:h-[34px]';

const BANNER = 'flex items-start gap-[10px] px-[14px] py-3 rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border border-transparent [animation:ap-fade-in_.25s_ease_both]';
const BANNER_BAD = 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]';
const BANNER_SVG = 'flex-none mt-px';

const SAVE_BAR = 'sticky bottom-3 z-[12] flex items-center justify-between gap-3 flex-wrap px-4 py-3 rounded-[18px] bg-[color-mix(in_srgb,var(--surface,#fff)_92%,transparent)] border border-line [box-shadow:var(--ap-shadow)] backdrop-blur-[16px] [@media(max-width:720px)]:static';

function toForm(s) {
  const safe = s || {};
  return {
    min_deposit: String(safe.min_deposit ?? ''),
    max_deposit: String(safe.max_deposit ?? ''),
    min_withdraw: String(safe.min_withdraw ?? ''),
    max_withdraw: String(safe.max_withdraw ?? ''),
    withdraw_fee_pct: String(safe.withdraw_fee_pct ?? 0),
    withdraw_fee_flat: String(safe.withdraw_fee_flat ?? 0),
    auto_approve_limit: String(safe.auto_approve_limit ?? 0),
    referral_pct_l1: String(safe.referral_pct_l1 ?? 0),
    referral_pct_l2: String(safe.referral_pct_l2 ?? 0),
    referral_pct_l3: String(safe.referral_pct_l3 ?? 0),
    welcome_bonus: String(safe.welcome_bonus ?? 0),
    payout_maintenance: !!safe.payout_maintenance,
    withdraw_locked_all: !!safe.withdraw_locked_all,
    support_auto: !!safe.support_auto,
    announcement_enabled: !!safe.announcement?.enabled,
    announcement_text: safe.announcement?.text || '',
    checkin_rewards: (safe.checkin_rewards || []).join(', '),
    capsule_prizes: (safe.capsule_prizes || []).map((p) => ({ label: p.label || '', amount: String(p.amount ?? ''), weight: String(p.weight ?? '') })),
    team_enabled: !!safe.team_goals?.enabled,
    team_tiers: (safe.team_goals?.tiers || []).map((t) => ({ tier: String(t.tier ?? ''), target: String(t.target ?? ''), reward: String(t.reward ?? '') })),
  };
}

function Toggle({ title, text, checked, onChange, tone }) {
  const toneKey = tone || '';
  return (
    <label className={TOGGLE}>
      <input type="checkbox" className="absolute opacity-0 w-px h-px pointer-events-none" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={cn(TOGGLE_TRACK, checked && TOGGLE_TRACK_ON[toneKey])} aria-hidden="true">
        <span className={cn(TOGGLE_KNOB, checked && 'translate-x-[18px]')} />
      </span>
      <span className="flex-1 min-w-0"><b className="block text-[12.5px] font-[680]">{title}</b><small className="block text-[11.5px] text-muted leading-[1.45] mt-px">{text}</small></span>
    </label>
  );
}

function NumField({ id, label, hint, value, onChange, prefix, suffix }) {
  return (
    <div className={FIELD}>
      <label className={LABEL} htmlFor={id}>{label}</label>
      <div className={NUM_WRAP}>
        {prefix ? <span className={NUM_AFFIX}>{prefix}</span> : null}
        <input id={id} className={NUM_INPUT} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, ''))} />
        {suffix ? <span className={NUM_AFFIX}>{suffix}</span> : null}
      </div>
      {hint ? <span className={HINT}>{hint}</span> : null}
    </div>
  );
}

export default function SettingsTab({ data, act, notify }) {
  const settings = data.settings || {};
  const sig = useMemo(() => JSON.stringify(settings), [settings]);
  const [form, setForm] = useState(() => toForm(settings));
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [savedAt, setSavedAt] = useState(null);

  useEffect(() => {
    setForm(toForm(settings));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setFormError('');
    setSavedAt(null);
  }

  function setPrize(i, key, value) {
    setForm((f) => ({ ...f, capsule_prizes: f.capsule_prizes.map((p, idx) => (idx === i ? { ...p, [key]: value } : p)) }));
    setFormError('');
    setSavedAt(null);
  }
  function addPrize() {
    setForm((f) => ({ ...f, capsule_prizes: [...f.capsule_prizes, { label: '', amount: '', weight: '10' }] }));
  }
  function removePrize(i) {
    setForm((f) => ({ ...f, capsule_prizes: f.capsule_prizes.filter((_, idx) => idx !== i) }));
  }
  function setTier(i, key, value) {
    setForm((f) => ({ ...f, team_tiers: f.team_tiers.map((t, idx) => (idx === i ? { ...t, [key]: value } : t)) }));
    setFormError('');
    setSavedAt(null);
  }
  function addTier() {
    setForm((f) => ({ ...f, team_tiers: [...f.team_tiers, { tier: String(f.team_tiers.length + 1), target: '', reward: '' }] }));
  }
  function removeTier(i) {
    setForm((f) => ({ ...f, team_tiers: f.team_tiers.filter((_, idx) => idx !== i) }));
  }

  async function save(e) {
    e.preventDefault();
    if (busy) return;
    setFormError('');
    setSavedAt(null);

    const checkin = form.checkin_rewards.split(',').map((x) => x.trim()).filter(Boolean).map(Number);
    if (!checkin.length || checkin.some((n) => !Number.isFinite(n) || n < 0 || n > 10000)) {
      setFormError('Check-in rewards must be a comma-separated list of numbers between 0 and 10000 (e.g. 1, 2, 3, 5, 8, 12, 20).');
      return;
    }
    const prizes = form.capsule_prizes.map((p) => ({ label: p.label.trim() || `₱${Number(p.amount) || 0}`, amount: Number(p.amount), weight: Number(p.weight) }));
    if (!prizes.length || prizes.some((p) => !Number.isFinite(p.amount) || p.amount < 0 || !Number.isFinite(p.weight) || p.weight <= 0)) {
      setFormError('Capsule prizes need a valid amount (0 or more) and a weight greater than 0.');
      return;
    }
    const tiers = form.team_tiers.map((t, i) => ({ tier: Number(t.tier) || i + 1, target: Number(t.target), reward: Number(t.reward) }));
    if (tiers.some((t) => !Number.isFinite(t.target) || t.target < 1 || !Number.isFinite(t.reward) || t.reward < 0)) {
      setFormError('Team goal tiers need a target of at least 1 and a reward of 0 or more.');
      return;
    }

    const patch = {
      min_deposit: Number(form.min_deposit),
      max_deposit: Number(form.max_deposit),
      min_withdraw: Number(form.min_withdraw),
      max_withdraw: Number(form.max_withdraw),
      withdraw_fee_pct: Number(form.withdraw_fee_pct || 0),
      withdraw_fee_flat: Number(form.withdraw_fee_flat || 0),
      auto_approve_limit: Number(form.auto_approve_limit || 0),
      referral_pct_l1: Number(form.referral_pct_l1 || 0),
      referral_pct_l2: Number(form.referral_pct_l2 || 0),
      referral_pct_l3: Number(form.referral_pct_l3 || 0),
      welcome_bonus: Number(form.welcome_bonus || 0),
      payout_maintenance: form.payout_maintenance,
      withdraw_locked_all: form.withdraw_locked_all,
      support_auto: form.support_auto,
      announcement: { enabled: form.announcement_enabled, text: form.announcement_text.trim() },
      checkin_rewards: checkin,
      capsule_prizes: prizes,
      team_goals: { enabled: form.team_enabled, tiers },
    };

    setBusy(true);
    try {
      await act({ action: 'settings.save', patch }, 'Settings saved');
      setSavedAt(new Date().toISOString());
    } catch (err) {
      setFormError(err.message || 'Could not save settings.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col">
      <div className={HEAD}>
        <div className="min-w-0">
          <span className={EYEBROW}><Icon name="settings" size={13} /> Site configuration</span>
          <h1 className="text-[clamp(25px,2.8vw,33px)] leading-[1.1] font-[760] tracking-[-.035em] mt-2 mb-[6px]">Settings</h1>
          <p className={SUB}>Control top-up and withdrawal limits, fees, referral commissions, daily perks, announcements and maintenance switches. Changes apply immediately across the app.</p>
        </div>
        <div className={HEAD_ACTS}>
          {savedAt ? <span className={cn(CHIP, CHIP_OK)}><Icon name="check" size={12} /> Saved</span> : null}
        </div>
      </div>

      <form onSubmit={save} noValidate className="flex flex-col gap-[14px]">
        <div className={cn(CARD, CARD_LG)}>
          <div className={cn(CARD_H, 'mb-3')}><h3 className={CARD_H_H3}><Icon name="topup" size={17} /> Top-up limits</h3><small className={CARD_H_SMALL}>Amount members can add per top-up</small></div>
          <div className={FIELDS_3}>
            <NumField id="st-min-dep" label="Minimum top-up" prefix="₱" value={form.min_deposit} onChange={(v) => set('min_deposit', v)} hint="Applies to wallet top-ups without a robot." />
            <NumField id="st-max-dep" label="Maximum top-up" prefix="₱" value={form.max_deposit} onChange={(v) => set('max_deposit', v)} hint="Robot hires use the higher of plan max and this value." />
          </div>
        </div>

        <div className={cn(CARD, CARD_LG)}>
          <div className={cn(CARD_H, 'mb-3')}><h3 className={CARD_H_H3}><Icon name="withdraw" size={17} /> Withdrawals &amp; fees</h3><small className={CARD_H_SMALL}>Limits, fees and auto-approval</small></div>
          <div className={FIELDS_3}>
            <NumField id="st-min-wd" label="Minimum withdrawal" prefix="₱" value={form.min_withdraw} onChange={(v) => set('min_withdraw', v)} />
            <NumField id="st-max-wd" label="Maximum withdrawal" prefix="₱" value={form.max_withdraw} onChange={(v) => set('max_withdraw', v)} />
            <NumField id="st-auto" label="Auto-approve limit" prefix="₱" value={form.auto_approve_limit} onChange={(v) => set('auto_approve_limit', v)} hint="Net payouts at or below this amount are paid instantly. 0 disables." />
            <NumField id="st-fee-pct" label="Withdrawal fee" suffix="%" value={form.withdraw_fee_pct} onChange={(v) => set('withdraw_fee_pct', v)} hint="Percentage of the withdrawal amount." />
            <NumField id="st-fee-flat" label="Flat withdrawal fee" prefix="₱" value={form.withdraw_fee_flat} onChange={(v) => set('withdraw_fee_flat', v)} hint="Added to the percentage fee." />
          </div>
        </div>

        <div className={cn(CARD, CARD_LG)}>
          <div className={cn(CARD_H, 'mb-3')}><h3 className={CARD_H_H3}><Icon name="team" size={17} /> Referral commissions &amp; bonuses</h3><small className={CARD_H_SMALL}>Percentages of each referred hire</small></div>
          <div className={FIELDS_3}>
            <NumField id="st-ref1" label="Level 1 commission" suffix="%" value={form.referral_pct_l1} onChange={(v) => set('referral_pct_l1', v)} />
            <NumField id="st-ref2" label="Level 2 commission" suffix="%" value={form.referral_pct_l2} onChange={(v) => set('referral_pct_l2', v)} />
            <NumField id="st-ref3" label="Level 3 commission" suffix="%" value={form.referral_pct_l3} onChange={(v) => set('referral_pct_l3', v)} />
            <NumField id="st-welcome" label="Welcome bonus" prefix="₱" value={form.welcome_bonus} onChange={(v) => set('welcome_bonus', v)} hint="Unlocks on the member’s first robot hire." />
          </div>
        </div>

        <div className={cn(CARD, CARD_LG)}>
          <div className={cn(CARD_H, 'mb-3')}><h3 className={CARD_H_H3}><Icon name="shield" size={17} /> Switches &amp; maintenance</h3><small className={CARD_H_SMALL}>Use with care</small></div>
          <div className="flex flex-col gap-2">
            <Toggle title="Payout maintenance mode" text="Pauses all new withdrawal requests with a maintenance notice." checked={form.payout_maintenance} onChange={(v) => set('payout_maintenance', v)} tone="warn" />
            <Toggle title="Lock all withdrawals" text="Blocks withdrawals for every member, regardless of account standing." checked={form.withdraw_locked_all} onChange={(v) => set('withdraw_locked_all', v)} tone="bad" />
            <Toggle title="Support auto-reply" text="Automatically answer common support questions until a teammate replies." checked={form.support_auto} onChange={(v) => set('support_auto', v)} />
          </div>
        </div>

        <div className={cn(CARD, CARD_LG)}>
          <div className={cn(CARD_H, 'mb-3')}><h3 className={CARD_H_H3}><Icon name="megaphone" size={17} /> Home announcement</h3><small className={CARD_H_SMALL}>Shown at the top of member dashboards</small></div>
          <Toggle title="Show announcement banner" text="Members can dismiss it for their current session." checked={form.announcement_enabled} onChange={(v) => set('announcement_enabled', v)} />
          <div className={FIELD} style={{ marginTop: 12 }}>
            <label className={LABEL} htmlFor="st-ann-text">Announcement text <span className={HINT}>Up to 300 characters</span></label>
            <textarea id="st-ann-text" className={TEXTAREA} rows={2} maxLength={300} value={form.announcement_text} onChange={(e) => set('announcement_text', e.target.value)} placeholder="e.g. New Admiral robot is live! Check the showroom." />
          </div>
        </div>

        <div className={cn(CARD, CARD_LG)}>
          <div className={cn(CARD_H, 'mb-3')}><h3 className={CARD_H_H3}><Icon name="checkin" size={17} /> Daily check-in rewards</h3><small className={CARD_H_SMALL}>One amount per cycle day</small></div>
          <div className={FIELD}>
            <label className={LABEL} htmlFor="st-checkin">Rewards list (comma-separated pesos)</label>
            <input id="st-checkin" className={INPUT} value={form.checkin_rewards} onChange={(e) => set('checkin_rewards', e.target.value)} placeholder="1, 2, 3, 5, 8, 12, 20" />
            <span className={HINT}>The cycle repeats after the last entry. Example: 1, 2, 3, 5, 8, 12, 20 gives ₱20 on day 7.</span>
          </div>
        </div>

        <div className={cn(CARD, CARD_LG)}>
          <div className={cn(CARD_H, 'mb-3')}>
            <h3 className={CARD_H_H3}><Icon name="capsule" size={17} /> Lucky capsule prizes</h3>
            <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM)} onClick={addPrize}><Icon name="plus" size={14} /> Add prize</button>
          </div>
          <div className={ROWS}>
            <div className={cn(ROW_HEAD, COLS_PRIZE)}><span>Label</span><span>Amount (₱)</span><span>Weight</span><span /></div>
            {form.capsule_prizes.map((p, i) => (
              <div key={i} className={cn(ROW_GRID, COLS_PRIZE)}>
                <input className={cn(INPUT, MINI_INPUT)} value={p.label} onChange={(e) => setPrize(i, 'label', e.target.value)} placeholder="e.g. ₱10" aria-label={`Prize ${i + 1} label`} maxLength={20} />
                <input className={cn(INPUT, MINI_INPUT)} inputMode="decimal" value={p.amount} onChange={(e) => setPrize(i, 'amount', e.target.value.replace(/[^\d.]/g, ''))} placeholder="10" aria-label={`Prize ${i + 1} amount`} />
                <input className={cn(INPUT, MINI_INPUT)} inputMode="decimal" value={p.weight} onChange={(e) => setPrize(i, 'weight', e.target.value.replace(/[^\d]/g, ''))} placeholder="10" aria-label={`Prize ${i + 1} weight`} />
                <button type="button" className={cn(BTN_BASE, BTN_GHOST, BTN_SM, ROW_ICON_BTN)} onClick={() => removePrize(i)} disabled={form.capsule_prizes.length <= 1} aria-label="Remove prize"><Icon name="trash" size={15} /></button>
              </div>
            ))}
          </div>
          <p className={cn(HINT, 'mt-2')} style={{ marginTop: 8 }}>Weights are relative chances — a prize with weight 20 is twice as likely as one with weight 10. Total weight {form.capsule_prizes.reduce((s, p) => s + (Number(p.weight) || 0), 0)}.</p>
        </div>

        <div className={cn(CARD, CARD_LG)}>
          <div className={cn(CARD_H, 'mb-3')}>
            <h3 className={CARD_H_H3}><Icon name="trophy" size={17} /> Team goal rewards</h3>
            <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM)} onClick={addTier}><Icon name="plus" size={14} /> Add tier</button>
          </div>
          <Toggle title="Enable team goals" text="Members can claim goal rewards when their team volume reaches the target." checked={form.team_enabled} onChange={(v) => set('team_enabled', v)} />
          <div className={ROWS} style={{ marginTop: 12 }}>
            <div className={cn(ROW_HEAD, COLS_TIER)}><span>Tier</span><span>Team volume target (₱)</span><span>Reward (₱)</span><span /></div>
            {form.team_tiers.map((t, i) => (
              <div key={i} className={cn(ROW_GRID, COLS_TIER)}>
                <input className={cn(INPUT, MINI_INPUT)} inputMode="numeric" value={t.tier} onChange={(e) => setTier(i, 'tier', e.target.value.replace(/[^\d]/g, ''))} placeholder={String(i + 1)} aria-label={`Tier ${i + 1} number`} />
                <input className={cn(INPUT, MINI_INPUT)} inputMode="decimal" value={t.target} onChange={(e) => setTier(i, 'target', e.target.value.replace(/[^\d.]/g, ''))} placeholder="5000" aria-label={`Tier ${i + 1} target`} />
                <input className={cn(INPUT, MINI_INPUT)} inputMode="decimal" value={t.reward} onChange={(e) => setTier(i, 'reward', e.target.value.replace(/[^\d.]/g, ''))} placeholder="100" aria-label={`Tier ${i + 1} reward`} />
                <button type="button" className={cn(BTN_BASE, BTN_GHOST, BTN_SM, ROW_ICON_BTN)} onClick={() => removeTier(i)} aria-label="Remove tier"><Icon name="trash" size={15} /></button>
              </div>
            ))}
          </div>
        </div>

        {formError ? <div className={cn(BANNER, BANNER_BAD)}><Icon name="warning" size={18} className={BANNER_SVG} /><span>{formError}</span></div> : null}

        <div className={SAVE_BAR}>
          <div>
            <b className="block text-[13px] font-bold">Save configuration</b>
            <small className="block text-[11.5px] text-muted mt-px">All changes are applied instantly and logged in the audit trail.</small>
          </div>
          <button type="submit" className={cn(BTN_BASE, BTN_PRIMARY, BTN_XL)} disabled={busy}>
            {busy ? <Spinner label="Saving settings…" small /> : <><Icon name="check" size={17} /> Save settings</>}
          </button>
        </div>
      </form>
    </div>
  );
}
