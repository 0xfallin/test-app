'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import Robot from '../../../components/Robot.js';
import { useApi, ErrorBox, EmptyState, Segmented, Countdown, PageHead } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { peso, fmtDate } from '../../../lib/format.js';
import { ROBOT_META } from '../../../lib/catalog.js';
import useIsMobile from '../../../components/useIsMobile.js';
import PositionsMobile from '../../../components/mobile/PositionsMobile.js';


const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_PRIMARY = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!`;
const BTN_PRIMARY_SM = `${BTN_PRIMARY} ${BTN_SM}`;
const BTN_SOFT = `${BTN_BASE} text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!`;
const BTN_SOFT_SM = `${BTN_SOFT} ${BTN_SM}`;
const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_PAD = `${CARD} p-5`;
const BANNER = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_INFO = `${BANNER} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;
const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_DOT = `before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current`;
const CHIP_SLATE = `${CHIP} bg-[var(--ap-slate-soft)] text-muted`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const CHIP_WARN = `${CHIP} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`;

const FLEET_SUMMARY = `grid grid-cols-4 gap-3 mb-[18px] max-[960px]:grid-cols-2 max-[560px]:gap-[9px]`;
const STAT = `flex items-center gap-[11px] px-[15px] py-[14px] rounded-[18px] bg-[var(--ap-card-bg)] border border-line shadow-sm min-w-0 [transition:box-shadow_.22s_ease] hover:shadow-[var(--ap-shadow-sm)] max-[560px]:p-3 max-[560px]:gap-2 max-[560px]:rounded-2xl`;
const STAT_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] max-[560px]:w-[34px] max-[560px]:h-[34px] max-[560px]:rounded-[10px]`;
const STAT_IC_TONES = {
  violet: STAT_IC,
  mint: `${STAT_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  sky: `${STAT_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  gold: `${STAT_IC} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`,
};
const STAT_TX = `min-w-0 flex flex-col gap-px [&_small]:text-[11px] [&_small]:font-[600] [&_small]:text-muted [&_b]:text-[18px] [&_b]:font-[750] [&_b]:tracking-[-.025em] [&_b]:tabular-nums [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis max-[560px]:[&_b]:text-[15.5px] max-[560px]:[&_small]:text-[10px]`;
const SHOW_NOTE = `text-[12px] text-muted inline-flex items-center gap-[6px]`;

const POS_GRID = `grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4 max-[560px]:grid-cols-1`;
const POS_CARD = `flex flex-col bg-[var(--ap-card-bg)] border border-line rounded-[24px] overflow-hidden shadow-sm [transition:transform_.2s,box-shadow_.2s] hover:-translate-y-[3px] hover:shadow-[var(--ap-shadow)]`;
const POS_TOP = `relative flex items-center gap-3 px-4 pt-4 pb-[14px] overflow-hidden bg-[radial-gradient(75%_110%_at_12%_10%,color-mix(in_srgb,var(--ba,#D2663E)_24%,transparent),transparent_64%),color-mix(in_srgb,var(--bb,#CF8F6F)_6%,transparent)] border-b border-line`;
const POS_ART = `w-[76px] h-[76px] rounded-[20px] grid place-items-center flex-none bg-[radial-gradient(circle_at_50%_42%,color-mix(in_srgb,var(--ba,#D2663E)_32%,#fff),color-mix(in_srgb,var(--bb,#CF8F6F)_16%,var(--surface,#fff)))] border border-[color-mix(in_srgb,var(--ba,#D2663E)_26%,transparent)] dark:bg-[radial-gradient(circle_at_50%_42%,color-mix(in_srgb,var(--ba,#D2663E)_28%,#2C1D14),color-mix(in_srgb,var(--bb,#CF8F6F)_20%,#20150F))] [&_.rb-wrap]:translate-y-[5%]`;
const POS_TITLE = `flex-1 min-w-0 [&_h3]:text-[18px] [&_h3]:font-[750] [&_h3]:tracking-[-.025em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3]:flex-wrap [&_p]:text-[11.5px] [&_p]:text-muted [&_p]:mt-[2px]`;
const POS_BODY = `px-4 pt-[15px] pb-4 flex flex-col gap-[11px] flex-1`;
const POS_PRINCIPAL = `flex items-baseline justify-between gap-2 [&_b]:text-[22px] [&_b]:font-[760] [&_b]:tracking-[-.03em] [&_b]:tabular-nums [&_span]:text-[11.5px] [&_span]:text-muted`;
const POS_PROG_ROW = `flex items-center justify-between text-[11px] text-muted mb-[5px] [&_b]:text-ink [&_b]:font-[700]`;
const PROGRESS = `h-2 rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)] overflow-hidden [&>i]:block [&>i]:h-full [&>i]:rounded-full [&>i]:bg-[linear-gradient(90deg,#D2663E,#D49B7E)] [&>i]:[transition:width_.5s_ease]`;
const PROGRESS_GREEN = `${PROGRESS} [&>i]:bg-[linear-gradient(90deg,#22D3B4,#3AA76D)]`;
const POS_NUMS = `grid grid-cols-3 gap-[6px] [&_div]:px-[9px] [&_div]:py-2 [&_div]:rounded-[12px] [&_div]:bg-[color-mix(in_srgb,var(--ap-ink)_4.5%,transparent)] [&_div]:min-w-0 [&_small]:block [&_small]:text-[9.5px] [&_small]:font-[650] [&_small]:text-muted [&_small]:uppercase [&_small]:tracking-[.04em] [&_small]:mb-[2px] [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis [&_b]:text-[12.5px] [&_b]:font-[750] [&_b]:tabular-nums [&_b]:whitespace-nowrap`;
const POS_FOOT = `flex items-center justify-between gap-2 mt-auto pt-[10px] border-t border-dashed border-line text-[11px] text-muted [&_b]:text-ink [&_b]:font-[700] [&_b]:inline-flex [&_b]:items-center [&_b]:gap-1`;
const HIRE_CARD = `flex flex-col items-center justify-center text-center gap-2 min-h-[260px] p-6 rounded-[24px] border-[1.5px] border-dashed border-[color-mix(in_srgb,var(--ap-violet)_36%,var(--ap-border))] bg-[linear-gradient(145deg,var(--ap-violet-soft),var(--ap-sky-soft))] [transition:transform_.2s,border-color_.2s] hover:-translate-y-[3px] hover:border-[var(--ap-violet)] [&_b]:text-[16px] [&_b]:font-[720] [&_small]:text-[12px] [&_small]:text-muted [&_small]:leading-[1.5] [&_small]:max-w-[230px]`;
const HIRE_PLUS = `w-[52px] h-[52px] rounded-[17px] grid place-items-center text-white bg-[linear-gradient(135deg,#D16239,#CF8F6F)] shadow-[0_12px_22px_-12px_rgba(219,133,101,.8)]`;

export default function PositionsPage() {
  const { data, loading, error, reload } = useApi('/api/positions');
  const [tab, setTab] = useState('active');
  const isMobile = useIsMobile();
  const positions = data?.positions || [];

  const counts = useMemo(() => {
    const active = positions.filter((p) => !p.is_complete).length;
    return { all: positions.length, active, ended: positions.length - active };
  }, [positions]);

  const filtered = useMemo(() => {
    if (tab === 'active') return positions.filter((p) => !p.is_complete);
    if (tab === 'ended') return positions.filter((p) => p.is_complete);
    return positions;
  }, [positions, tab]);

  const active = positions.filter((p) => !p.is_complete);
  const dailyOutput = active.reduce((s, p) => s + p.daily_amount, 0);
  const totalInvested = positions.reduce((s, p) => s + p.principal, 0);
  const totalEarned = positions.reduce((s, p) => s + p.earned_so_far, 0);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (isMobile) return <PositionsMobile data={data} />;

  return (
    <div>
      <PageHead
        icon="fleet"
        eyebrow="Robots at work"
        title="My fleet"
        sub="Every robot you hire, its daily output and how far along its 200-day run is."
        actions={<Link href="/app/bots" className={BTN_PRIMARY}><Icon name="plus" size={16} /> Hire a robot</Link>}
      />

      <div className={FLEET_SUMMARY}>
        <div className={STAT}><span className={STAT_IC_TONES.violet}><Icon name="bot" size={19} /></span><span className={STAT_TX}><small>Active robots</small><b>{counts.active}</b></span></div>
        <div className={STAT}><span className={STAT_IC_TONES.mint}><Icon name="trend" size={19} /></span><span className={STAT_TX}><small>Daily output</small><b>{peso(dailyOutput)}</b></span></div>
        <div className={STAT}><span className={STAT_IC_TONES.sky}><Icon name="wallet" size={19} /></span><span className={STAT_TX}><small>Total principal</small><b>{peso(totalInvested)}</b></span></div>
        <div className={STAT}><span className={STAT_IC_TONES.gold}><Icon name="trophy" size={19} /></span><span className={STAT_TX}><small>Robot output earned</small><b>{peso(totalEarned)}</b></span></div>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <Segmented
          ariaLabel="Filter fleet"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'active', label: 'Active robots', count: counts.active },
            { id: 'all', label: 'All', count: counts.all },
            { id: 'ended', label: 'Ended', count: counts.ended },
          ]}
        />
        <span className={SHOW_NOTE}><Icon name="wallet" size={14} /> Wallet: {peso(data?.balance || 0)}</span>
      </div>

      {filtered.length === 0 && tab === 'ended' ? (
        <div className={CARD_PAD}>
          <EmptyState icon="history" title="No completed runs yet" text="When a robot finishes its 200-day term, it will appear here with its full payout history." />
        </div>
      ) : (
        <div className={POS_GRID}>
          {filtered.map((p) => {
            const meta = ROBOT_META[p.kind] || ROBOT_META.nova;
            return (
              <article key={p.id} className={POS_CARD} style={{ '--ba': meta.a, '--bb': meta.b }}>
                <div className={POS_TOP}>
                  <span className={POS_ART}><Robot kind={p.kind} size={66} glow={meta.glow} style={{ width: 66, height: 71.5 }} /></span>
                  <div className={POS_TITLE}>
                    <h3>{meta.name} robot</h3>
                    <p>Level {meta.level} · {p.tier || meta.tier} · started {fmtDate(p.active_at, { year: false })}</p>
                  </div>
                  <span className={`${p.is_complete ? CHIP_SLATE : p.status === 'working' ? CHIP_OK : CHIP_WARN} ${CHIP_DOT}`}>
                    {p.is_complete ? 'Ended' : p.status === 'working' ? 'Working' : 'Charging'}
                  </span>
                </div>
                <div className={POS_BODY}>
                  <div className={POS_PRINCIPAL}>
                    <b>{peso(p.principal)}</b>
                    <span>principal · {(p.total_pct / 100).toLocaleString('en-PH')}× total</span>
                  </div>
                  <div>
                    <div className={POS_PROG_ROW}><span>Day {p.earning_day} of {p.plan_days}</span><b>{p.progress_pct}%</b></div>
                    <div className={p.is_complete ? PROGRESS_GREEN : PROGRESS}><i style={{ width: `${Math.max(2, p.progress_pct)}%` }} /></div>
                  </div>
                  <div className={POS_NUMS}>
                    <div><small>Daily output</small><b>{peso(p.daily_amount)}</b></div>
                    <div><small>Earned so far</small><b>{peso(p.earned_so_far)}</b></div>
                    <div><small>Total return</small><b>{peso(p.total_return)}</b></div>
                  </div>
                  <div className={POS_FOOT}>
                    <span>{p.is_complete ? <>Completed {fmtDate(p.closed_at)}</> : <><Icon name="clock" size={13} style={{ verticalAlign: -2 }} /> Next in <b><Countdown to={p.next_payout_at} /></b></>}</span>
                    <Link href={`/app/positions/${p.id}`} className={BTN_SOFT_SM}>Details <Icon name="chevronRight" size={13} /></Link>
                  </div>
                </div>
              </article>
            );
          })}
          {tab !== 'ended' ? (
            <Link href="/app/bots" className={HIRE_CARD}>
              <span className={HIRE_PLUS}><Icon name="plus" size={24} /></span>
              <b>Hire another robot</b>
              <small>Grow your daily output. From {peso(300, { decimals: 0 })} · paid every day of its run.</small>
              <span className={`${BTN_PRIMARY_SM} mt-1`}>View robots <Icon name="arrowRight" size={14} /></span>
            </Link>
          ) : null}
        </div>
      )}

      {tab === 'active' && counts.active === 0 ? (
        <div className={`${BANNER_INFO} mt-4`}>
          <Icon name="info" size={18} />
          <span>You don’t have an active robot yet. Pick one from the showroom and it starts paying daily output after its first 24 hours.</span>
        </div>
      ) : null}
    </div>
  );
}
