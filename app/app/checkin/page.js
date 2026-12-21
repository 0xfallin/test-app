'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import Robot from '../../../components/Robot.js';
import { useApi, api, toast, publishBalance, celebrate, ErrorBox, PageHead, Spinner, AnimatedNumber } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { peso, fmtDate } from '../../../lib/format.js';
import useIsMobile from '../../../components/useIsMobile.js';
import CheckinMobile from '../../../components/mobile/CheckinMobile.js';

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color:color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!';
const BTN_PRIMARY = 'text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!';
const BTN_GHOST = 'bg-transparent!';
const BTN_SM = 'h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!';
const BTN_XL = 'h-[50px]! px-[24px]! text-[15px]!';
const CHIP_VIOLET = 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]';
const CHIP_BASE = 'inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent';
const CARD = 'relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-[var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';
const PAD = 'p-[20px] max-[560px]:p-[16px]';
const CARD_TINT = 'relative border border-line rounded-[var(--ap-r)] shadow-[var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease] p-[20px] max-[560px]:p-[16px] [background:linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]';
const CARD_H = 'flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]';
const ROW = 'group flex items-center gap-[12px] p-[13px_2px] border-b [border-bottom-color:color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 last:border-b-0 last:pb-[2px] first:pt-[2px]';
const ROW_IC = 'w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-[16px] bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]';
const ROW_TX = 'flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis';
const ROW_AMT = 'text-right flex-none flex flex-col gap-[2px] [&_b]:text-[13.5px] [&_b]:font-[720] [&_b]:tabular-nums [&_small]:text-[10.5px] [&_small]:text-muted';
const MINI_NOTE = 'text-[11px] leading-[1.5] text-muted';
const SECTION_HEAD = 'flex items-center justify-between gap-[12px] mt-[22px] mb-[12px] flex-wrap [&_h2]:text-[17px] [&_h2]:font-[720] [&_h2]:tracking-[-.02em] [&_h2]:flex [&_h2]:items-center [&_h2]:gap-[8px] [&_h3]:text-[17px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[8px]';
const STEPS = 'flex flex-col gap-[12px]';
const STEP = 'flex gap-[12px] items-start [&_b]:block [&_b]:text-[13.5px] [&_b]:font-[680] [&_b]:mb-[2px] [&_p]:text-[12px] [&_p]:leading-[1.5] [&_p]:text-muted';
const STEP_N = 'w-[30px] h-[30px] rounded-[10px] grid place-items-center flex-none text-[12px] font-[750] text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]';
const EMPTY = 'flex flex-col items-center justify-center text-center gap-[7px] p-[36px_20px] [&_b]:text-[15px] [&_b]:font-[700] [&_p]:text-[12.5px] [&_p]:text-muted [&_p]:max-w-[360px] [&_p]:leading-[1.55]';

function CheckinDesktop() {
  const { data, loading, error, reload, setData } = useApi('/api/checkin');
  const [busy, setBusy] = useState(false);
  const [justWon, setJustWon] = useState(null);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const rewards = data.rewards || [];
  const claimed = !!data.claimed;
  const todayIdx = claimed ? (Math.max(1, data.streak) - 1) % rewards.length : data.next_index % rewards.length;
  const streak = Number(data.streak || 0);
  const nextReward = Number(data.next_reward || 0);

  async function claim() {
    if (busy || claimed) return;
    setBusy(true);
    try {
      const res = await api('/api/checkin', { method: 'POST' });
      if (res.status) setData({ ...res.status, balance: res.balance ?? res.status.balance });
      if (res.balance != null) publishBalance(res.balance);
      setJustWon(Number(res.amount || 0));
      celebrate({ coins: true, count: 85 });
      toast(`Checked in! ${peso(res.amount)} added to your wallet.`);
    } catch (err) {
      toast(err.message || 'Could not check in right now.', 'error');
      reload({ silent: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHead
        icon="checkin"
        eyebrow="Daily perk"
        title="Daily check-in"
        sub="Come back every day to grow your streak. Rewards grow larger the longer you keep checking in — day 7 pays the biggest reward of the cycle."
        actions={<Link href="/app/activity?cat=perks" className={`${BTN_BASE} ${BTN_GHOST} ${BTN_SM}`}><Icon name="history" size={15} /> Check-in history</Link>}
      />

      {justWon != null ? (
        <div className="flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border border-[color:color-mix(in_srgb,var(--ap-green)_22%,transparent)] bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] [animation:ap-fade-in_.25s_ease_both]" style={{ marginBottom: 16 }}>
          <Icon name="spark" size={18} className="flex-none mt-px" />
          <span><b>+{peso(justWon)} claimed!</b> Your streak is now {streak} day{streak === 1 ? '' : 's'}. Come back tomorrow for the next reward.</span>
        </div>
      ) : null}

      <div className="ci2-grid">
        <div className="ci2-main">
          <section className="ci2-hero">
            <div className="ci2-copy">
              <span className="ci2-lbl">{claimed ? 'Checked in today' : 'Ready to claim'}</span>
              <div className="ci2-days">
                <AnimatedNumber as="b" value={streak} duration={700} />
                <span>day{streak === 1 ? '' : 's'} in a row</span>
              </div>
              <h2 style={{ fontSize: 'clamp(19px, 2.2vw, 25px)', fontWeight: 770, letterSpacing: '-.03em', marginBottom: 8 }}>
                {claimed ? `You’re on a ${streak}-day streak!` : streak > 0 ? `Keep your ${streak}-day streak alive` : 'Start your check-in streak'}
              </h2>
              <div className="ci2-chips">
                <span><Icon name="gift" size={12} /> Today {peso(claimed ? (data.claimed_amount || 0) : nextReward)}</span>
                <span><Icon name="wallet" size={12} /> Wallet {peso(data.balance || 0)}</span>
                <span><Icon name="trophy" size={12} /> Day {rewards.length} pays {peso(rewards[rewards.length - 1] || 0, { decimals: 0 })}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                <button type="button" className={`${BTN_BASE} ${BTN_PRIMARY} h-[50px]! px-[24px]! text-[15px]! ci2-claim`} onClick={claim} disabled={busy || claimed}>
                  {busy ? <Spinner label="Claiming…" small /> : claimed ? <><Icon name="check" size={17} /> Claimed today</> : <><Icon name="gift" size={17} /> Claim {peso(nextReward)}</>}
                </button>
                {claimed ? <Link href="/app/capsules" className={`${BTN_BASE} ${BTN_GHOST} ${BTN_XL} text-ink`} >Try lucky capsule <Icon name="arrowRight" size={15} /></Link> : null}
              </div>
            </div>
            <div className={`ci2-art${justWon != null ? ' won' : ''}`} aria-hidden="true">
              {!claimed ? <span className="ci2-zzz"><i>z</i><i>z</i><i>z</i></span> : null}
              <Robot kind="nova" size={128} sleep={!claimed && justWon == null} glow="#9AFBFF" style={{ width: 128, height: 138.67 }} />
              <span className="ci2-chest"><Icon name="gift" size={22} /></span>
            </div>
          </section>

          <p className={`${MINI_NOTE} ci2-note`}>
            <Icon name="info" size={14} />
            <span>
              {claimed
                ? `Today’s reward was ${peso(data.claimed_amount || 0)}. Your next reward is ${peso(nextReward)} — check in again tomorrow after midnight (Philippine time).`
                : `Check in now to receive ${peso(nextReward)} straight into your wallet. No strings attached — one claim per day, resetting at midnight Philippine time.`}
            </span>
          </p>

          <div className={SECTION_HEAD}>
            <h2><Icon name="gift" size={18} /> Your {rewards.length}-day reward cycle</h2>
            <small style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>Miss a day and the streak resets</small>
          </div>
          <div className="ci2-week-card">
            <div className="ci2-week-head">
              <b>Week progress</b>
              <small>{claimed ? `${streak} day${streak === 1 ? '' : 's'} checked in` : 'Claim today to light up the next box'}</small>
            </div>
            <div className="ci2-week">
              {rewards.map((amount, i) => {
                const done = claimed ? i <= todayIdx : i < todayIdx;
                const today = i === todayIdx;
                return (
                  <div key={i} className={`ci2-wd${done ? ' done' : ''}${today ? ' today' : ''}`} title={`Day ${i + 1}: ${peso(amount)}`}>
                    <small>D{i + 1}</small>
                    <b>{peso(amount, { decimals: 0 })}</b>
                    <i>{done ? <Icon name="check" size={12} /> : today ? (claimed ? <Icon name="check" size={11} /> : <Icon name="gift" size={11} />) : i === rewards.length - 1 ? <Icon name="trophy" size={11} /> : <Icon name="lock" size={10} />}</i>
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <span className={MINI_NOTE}>Day 1 starts at {peso(rewards[0] || 0, { decimals: 0 })} and climbs to {peso(rewards[rewards.length - 1] || 0, { decimals: 0 })} on day {rewards.length}.</span>
              <span className={`${CHIP_BASE} ${CHIP_VIOLET}`}><Icon name="spark" size={12} /> Cycle restarts after day {rewards.length}</span>
            </div>
          </div>

          <div className="grid gap-[16px] grid-cols-2 max-[960px]:grid-cols-1">
            <div className={`${CARD} ${PAD}`}>
              <div className={CARD_H}><h3><Icon name="history" size={17} /> Recent check-ins</h3><small>{data.recent?.length || 0} recorded</small></div>
              {data.recent?.length ? (
                <div className="flex flex-col">
                  {data.recent.slice(0, 8).map((r) => (
                    <div key={r.day} className={ROW}>
                      <span className={ROW_IC}><Icon name="checkin" size={17} /></span>
                      <span className={ROW_TX}><b>{fmtDate(r.day)}</b><small>Daily check-in reward</small></span>
                      <span className={ROW_AMT}><b className="text-[color:var(--ap-green)]">+{peso(r.amount)}</b></span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={EMPTY} style={{ padding: '22px 12px' }}>
                  <span className="w-[56px] h-[56px] rounded-[18px] grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-grad-soft)] mb-[4px]"><Icon name="checkin" size={24} /></span>
                  <b>No check-ins yet</b>
                  <p>Claim today’s reward to start your streak.</p>
                </div>
              )}
            </div>
            <div className={CARD_TINT}>
              <div className={CARD_H}><h3><Icon name="info" size={17} /> How check-in works</h3></div>
              <div className={STEPS}>
                <div className={STEP}><span className={STEP_N}>1</span><div><b>One check-in per day</b><p>Check-ins follow Philippine time (Asia/Manila). Come back after midnight for the next one.</p></div></div>
                <div className={STEP}><span className={STEP_N}>2</span><div><b>Rewards grow each day</b><p>Day 1 starts at {peso(rewards[0] || 0, { decimals: 0 })} and climbs to {peso(rewards[rewards.length - 1] || 0, { decimals: 0 })} on day {rewards.length}. After day {rewards.length} the cycle starts again.</p></div></div>
                <div className={STEP}><span className={STEP_N}>3</span><div><b>Miss a day? Streak resets</b><p>Check in daily to keep your streak and reach the bigger rewards. Rewards are credited to your wallet instantly.</p></div></div>
              </div>
            </div>
          </div>
        </div>

        <aside className="ci2-side">
          <div className={`${CARD} p-[24px]! max-[560px]:p-[16px]! ci2-next`}>
            <div className="ci2-next-head">
              <span className="ci2-next-ic"><Icon name={claimed ? 'spark' : 'gift'} size={19} /></span>
              <div>
                <b>{claimed ? 'Next reward' : 'Reward waiting'}</b>
                <small>{claimed ? 'Unlocks after midnight PH time' : 'Tap Claim to collect instantly'}</small>
              </div>
            </div>
            <div className="ci2-next-amt">{peso(nextReward)}</div>
            <div className="h-[8px] rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)] overflow-hidden [&>i]:block [&>i]:h-full [&>i]:rounded-[inherit] [&>i]:[transition:width_.5s_ease] [&>i]:[background:var(--ap-grad-gold)]" style={{ marginTop: 10 }}><i style={{ width: `${Math.min(100, Math.round(((streak + (claimed ? 0 : 1)) / Math.max(1, rewards.length)) * 100))}%` }} /></div>
            <div className="ci2-next-foot">
              <span>Streak {streak}/{rewards.length}</span>
              <span>Wallet {peso(data.balance || 0)}</span>
            </div>
          </div>

          <div className={`${CARD} p-[24px] max-[560px]:p-[16px]`} style={{ textAlign: 'center' }}>
            <Robot kind="titan" size={92} glow="#FFD27A" style={{ width: 92, height: 99.67, margin: '0 auto' }} className="[animation:ap-float-soft_5s_ease-in-out_infinite]" />
            <b style={{ display: 'block', fontSize: 14, marginTop: 6 }}>Nova is keeping your streak safe</b>
            <p className={`${MINI_NOTE} mt-[3px]`} style={{ marginTop: 3 }}>Check in daily to unlock bigger rewards on day {rewards.length} — it resets at midnight Philippine time.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CheckinPage() {
  const isMobile = useIsMobile();
  return isMobile ? <CheckinMobile /> : <CheckinDesktop />;
}
