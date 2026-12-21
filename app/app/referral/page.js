'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import { useApi, api, toast, publishBalance, celebrate, ErrorBox, PageHead, Segmented, Spinner, CopyButton, EmptyState, AnimatedNumber, Modal } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { peso, nicePhone, fmtDate } from '../../../lib/format.js';
import useIsMobile from '../../../components/useIsMobile.js';
import ReferralMobile from '../../../components/mobile/ReferralMobile.js';

const CALC_AMOUNTS = [300, 800, 1500, 3000, 5000, 8000];

const BTN = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color:color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!';
const BTN_PRIMARY = 'text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!';
const BTN_SOFT = 'text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!';
const BTN_GHOST = 'bg-transparent!';
const BTN_GOLD = 'text-[#3B2500]! [background:var(--ap-grad-gold)]! [border-color:transparent]! shadow-[0_12px_24px_-14px_rgba(233,165,22,.8),inset_0_1px_0_rgba(255,255,255,.5)]!';
const BTN_SM = 'h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!';
const BTN_BLOCK = 'w-full!';
const CARD = 'relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-[var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';
const PAD = 'p-[20px] max-[560px]:p-[16px]';
const PAD_LG = 'p-[24px] max-[560px]:p-[16px]';
const TINT = '[background:linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]!';
const CHIP = 'inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap bg-[var(--ap-slate-soft)] text-muted border border-transparent';
const CHIP_OK = 'bg-[var(--ap-green-soft)]! text-[color:var(--ap-green)]!';
const CHIP_GOLD = 'bg-[var(--ap-gold-soft)]! text-[color:var(--ap-gold)]!';
const CHIP_SLATE = 'bg-[var(--ap-slate-soft)]! text-muted!';
const CHIP_VIOLET = 'bg-[var(--ap-violet-soft)]! text-[color:var(--ap-violet)]! dark:text-[#EBD1C4]!';
const ROW = 'group flex items-center gap-[12px] px-[2px] py-[13px] border-b [border-bottom-color:color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 last:border-b-0 last:pb-[2px] first:pt-[2px]';
const ROW_IC = 'w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-[16px] bg-[var(--ap-slate-soft)] text-muted [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]';
const ROW_IC_MINT = 'bg-[var(--ap-green-soft)]! text-[color:var(--ap-green)]!';
const ROW_IC_GOLD = 'bg-[var(--ap-gold-soft)]! text-[color:var(--ap-gold)]!';
const ROW_IC_SKY = 'bg-[var(--ap-sky-soft)]! text-[color:var(--ap-sky)]!';
const ROW_IC_VIOLET = 'bg-[var(--ap-violet-soft)]! text-[color:var(--ap-violet)]!';
const ROW_IC_PINK = 'bg-[var(--ap-pink-soft)]! text-[color:var(--ap-pink)]!';
const ROW_IC_SLATE = 'bg-[var(--ap-slate-soft)]! text-muted!';
const ROW_TX = 'flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis';
const ROW_AMT = 'text-right flex-none flex flex-col gap-[2px] [&_b]:text-[13.5px] [&_b]:font-[720] [&_b]:tabular-nums [&_small]:text-[10.5px] [&_small]:text-muted';
const MONO = 'font-mono tabular-nums';
const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const INPUT = 'w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-dim placeholder:font-[450] focus:outline-none focus:border-[color:var(--ap-violet)] focus:shadow-[0_0_0_3px_var(--ap-violet-soft)]';
const CARD_H = 'flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]';
const GRID_TWO = 'grid grid-cols-2 gap-[16px] max-[960px]:grid-cols-1';
const GRID_THREE = 'grid grid-cols-3 gap-[16px] max-[960px]:grid-cols-1';
const GRID_FOUR = 'grid grid-cols-4 gap-[16px] max-[1080px]:grid-cols-2 max-[560px]:gap-[10px]';
const GOAL_GRID = `${GRID_FOUR} items-stretch max-[960px]:grid-cols-2 max-[560px]:grid-cols-1`;
const STATS = 'grid grid-cols-4 gap-[12px] mb-[16px] max-[1080px]:grid-cols-2';
const STAT = 'flex items-center gap-[11px] px-[15px] py-[14px] rounded-[18px] bg-[var(--ap-card-bg)] border border-line shadow-[var(--ap-shadow-sm)] min-w-0 [transition:transform_.2s_ease,box-shadow_.2s_ease] hover:[transform:translateY(-2px)] hover:shadow-[var(--ap-shadow-sm)] max-[560px]:p-[12px] max-[560px]:gap-[8px] max-[560px]:rounded-[16px]';
const STAT_IC = 'w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] max-[560px]:w-[34px] max-[560px]:h-[34px] max-[560px]:rounded-[10px]';
const STAT_IC_MINT = 'bg-[var(--ap-green-soft)]! text-[color:var(--ap-green)]!';
const STAT_IC_GOLD = 'bg-[var(--ap-gold-soft)]! text-[color:var(--ap-gold)]!';
const STAT_IC_SKY = 'bg-[var(--ap-sky-soft)]! text-[color:var(--ap-sky)]!';
const STAT_TX = 'min-w-0 flex flex-col gap-[1px] [&_small]:text-[11px] [&_small]:font-[600] [&_small]:text-muted [&_b]:text-[18px] [&_b]:font-[750] [&_b]:tracking-[-.025em] [&_b]:tabular-nums [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis max-[560px]:[&_small]:text-[10px] max-[560px]:[&_b]:text-[15.5px]';
const BANNER_INFO = 'flex items-start gap-[10px] px-[14px] py-[12px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)] [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px';
const REF_HERO = `${CARD} ${PAD_LG} relative overflow-hidden flex items-center gap-[18px] mb-[16px] [background:radial-gradient(80%_110%_at_100%_0%,rgba(213,113,76,.2),transparent_55%),radial-gradient(70%_100%_at_88%_100%,rgba(212,155,126,.2),transparent_55%),var(--ap-card-bg)]!`;
const SECTION_HEAD = 'flex items-center justify-between gap-[12px] mt-[22px] mb-[12px] flex-wrap [&_h2]:text-[17px] [&_h2]:font-[720] [&_h2]:tracking-[-.02em] [&_h2]:flex [&_h2]:items-center [&_h2]:gap-[8px] [&_h3]:text-[17px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[8px]';
const REF_LEVEL = 'flex items-center gap-[10px] [&_b]:block [&_b]:text-[13px] [&_b]:font-[700] [&_b]:mb-[2px] [&_small]:block [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:leading-[1.45] [&>span]:flex-none';
const REF_SHARE = 'flex items-center gap-[8px] flex-wrap mt-[12px]';
const REF_CODE = 'flex flex-col px-[14px] py-[8px] rounded-[14px] border border-dashed border-[color-mix(in_srgb,var(--ap-violet)_42%,transparent)] bg-[var(--ap-violet-soft)] [&_small]:text-[9.5px] [&_small]:font-[750] [&_small]:uppercase [&_small]:tracking-[.07em] [&_small]:text-muted [&_b]:text-[17px] [&_b]:font-[780] [&_b]:tracking-[.08em] [&_b]:text-[color:var(--ap-violet)]';
const COPY_ROW = 'flex items-center gap-[8px]';
const COPY_INPUT = `${INPUT} h-[40px]! font-mono text-[12px]!`;
const REF_ART = 'relative w-[176px] h-[156px] flex-none grid place-items-center max-[960px]:w-[140px] max-[960px]:h-[136px] max-[560px]:hidden [&_img]:relative [&_img]:z-[1] [&_img]:[filter:drop-shadow(0_16px_18px_rgba(76,49,34,.26))]';
const REF_BUBBLE = 'absolute z-[2] w-[40px] h-[40px] rounded-[14px] grid place-items-center bg-surface border border-line shadow-[var(--ap-shadow)]';
const INVITE_TABS = 'inline-flex gap-[4px] p-[3px] rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)]';
const INVITE_TAB = 'border-0 bg-transparent rounded-full px-[11px] py-[5px] text-[11px] font-[680] text-muted cursor-pointer [transition:background_.18s_ease,color_.18s_ease,box-shadow_.18s_ease]';
const INVITE_TAB_ON = 'bg-surface! text-[color:var(--ap-violet)]! shadow-[0_3px_9px_-5px_rgba(46,30,20,.3)] dark:bg-[rgba(255,255,255,.12)]! dark:text-[#ECD4C8]!';
const INVITE_BODY = 'flex items-center gap-[12px] flex-wrap';
const INVITE_MSG = 'flex-1 min-w-[220px] px-[13px] py-[11px] rounded-[16px] bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] border border-dashed border-[color-mix(in_srgb,var(--ap-violet)_26%,var(--ap-border))] text-[12.5px] leading-[1.55] text-ink [animation:ap-fade-in_.25s_ease_both]';
const REF_CALC = 'relative overflow-hidden p-[18px] rounded-[24px] mb-[18px] [background:radial-gradient(90%_130%_at_100%_0%,rgba(212,155,126,.16),transparent_55%),radial-gradient(70%_110%_at_0%_100%,rgba(213,113,76,.13),transparent_58%),var(--surface,#fff)] border border-[color-mix(in_srgb,var(--ap-violet)_17%,transparent)] shadow-[var(--ap-shadow)]';
const CALC_HEAD = 'flex items-start justify-between gap-[10px] flex-wrap mb-[12px] [&_small]:block [&_small]:text-[9.5px] [&_small]:font-[780] [&_small]:tracking-[.11em] [&_small]:uppercase [&_small]:text-[color:var(--ap-violet)] [&_small]:mb-[2px] [&_h3]:text-[17px] [&_h3]:font-[770] [&_h3]:tracking-[-.025em] [&_p]:text-[11.5px] [&_p]:text-muted [&_p]:mt-[2px]';
const CALC_AMTS = 'flex flex-wrap gap-[7px] mb-[14px]';
const TIER_BTN = 'relative overflow-hidden h-[36px] px-[14px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_80%,transparent)] text-ink text-[12.5px] font-[700] cursor-pointer [transition:transform_.16s_ease,background_.16s_ease,border-color_.16s_ease,box-shadow_.16s_ease,color_.16s_ease] hover:[transform:translateY(-1px)] hover:border-[color:color-mix(in_srgb,var(--ap-violet)_40%,transparent)] active:[transform:scale(.97)]';
const TIER_BTN_ON = '[background:var(--ap-grad)]! text-white! [border-color:transparent]! shadow-[0_10px_20px_-12px_rgba(219,133,101,.8)]!';
const CALC_TREE = 'flex flex-col items-center';
const TREE_NODE = 'flex items-center gap-[9px] px-[12px] py-[9px] rounded-[15px] bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] border border-[color:color-mix(in_srgb,var(--ap-ink)_9%,transparent)] shadow-[var(--ap-shadow-sm)] min-w-0 [&_b]:block [&_b]:text-[12px] [&_b]:font-[730] [&_small]:block [&_small]:text-[10px] [&_small]:text-muted [&_small]:mt-px';
const TREE_NODE_YOU = 'border-[color:color-mix(in_srgb,var(--ap-violet)_35%,transparent)]! shadow-[0_0_0_3px_var(--ap-violet-soft)]! [animation:ap-node-glow_2.8s_ease-in-out_infinite]';
const TREE_ICO = 'w-[32px] h-[32px] rounded-[11px] grid place-items-center flex-none text-white [background:var(--ap-grad)]';
const TREE_LINES = "w-[min(78%,420px)] h-[20px] relative max-[560px]:hidden before:content-[''] before:absolute before:left-[16.6%] before:right-[16.6%] before:top-0 before:h-[10px] before:border-l-2 before:border-r-2 before:border-t-2 before:border-dashed before:border-[color:color-mix(in_srgb,var(--ap-violet)_34%,transparent)] before:rounded-t-[10px] [&>i]:absolute [&>i]:top-[10px] [&>i]:w-[2px] [&>i]:h-[10px] [&>i]:[background:repeating-linear-gradient(to_bottom,color-mix(in_srgb,var(--ap-violet)_40%,transparent)_0_3px,transparent_3px_6px)]";
const TREE_ROW = 'grid grid-cols-3 gap-[8px] w-full max-[560px]:grid-cols-1';
const TREE_ROW_NODE = `${TREE_NODE} flex-col! items-start! gap-[4px]! p-[10px]! [&_small]:m-0! max-[560px]:flex-row! max-[560px]:items-center!`;
const TREE_VAL = 'text-[16px] font-[800] tracking-[-.03em] tabular-nums text-[color:var(--ap-violet)] [animation:ap-pop_.28s_cubic-bezier(.16,1.3,.3,1)_both]';
const TREE_LVL = 'inline-flex items-center gap-[4px] text-[9.5px] font-[760] tracking-[.04em] uppercase text-muted';
const GOAL_CARD = `${CARD} ${PAD} flex flex-col gap-[10px]`;
const GOAL_READY = 'border-[color:color-mix(in_srgb,var(--ap-gold)_46%,transparent)]! shadow-[0_0_0_3px_var(--ap-gold-soft)]! bg-[color-mix(in_srgb,var(--ap-gold)_7%,var(--surface,#fff))]!';
const GOAL_CLAIMED = 'border-[color:color-mix(in_srgb,var(--ap-green)_30%,transparent)]! bg-[color-mix(in_srgb,var(--ap-green)_6%,var(--surface,#fff))]!';
const GOAL_TOP = 'flex items-center justify-between gap-[8px]';
const GOAL_AMT = 'flex items-baseline gap-[6px] [&_b]:text-[25px] [&_b]:font-[770] [&_b]:tracking-[-.035em] [&_b]:tabular-nums [&_small]:text-[11px] [&_small]:text-muted [&_small]:font-[550]';
const GOAL_PROG = 'flex flex-col';
const PROG_ROW = 'flex items-center justify-between text-[11px] text-muted mb-[5px] [&_b]:text-ink [&_b]:font-[700]';
const PROGRESS = 'h-[8px] rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)] overflow-hidden [&>i]:block [&>i]:h-full [&>i]:rounded-[inherit] [&>i]:[background:linear-gradient(90deg,#D2663E,#D49B7E)] [&>i]:[transition:width_.5s_ease]';
const PROGRESS_GOLD = `${PROGRESS} [&>i]:[background:var(--ap-grad-gold)]!`;
const PROGRESS_GREEN = `${PROGRESS} [&>i]:[background:linear-gradient(90deg,#22D3B4,#3AA76D)]!`;
const MINI_NOTE = 'text-[11px] leading-[1.5] text-muted';
const LINK = 'inline-flex items-center gap-[4px] font-[650] text-[color:var(--ap-violet)] dark:text-[#E8CABB] text-[13px] cursor-pointer bg-transparent border-0 p-0 hover:underline hover:underline-offset-[3px]';
const STEPS = 'flex flex-col gap-[12px]';
const STEP = 'flex gap-[12px] items-start [&_b]:block [&_b]:text-[13.5px] [&_b]:font-[680] [&_b]:mb-[2px] [&_p]:text-[12px] [&_p]:leading-[1.5] [&_p]:text-muted';
const STEP_N = 'w-[30px] h-[30px] rounded-[10px] grid place-items-center flex-none text-[12px] font-[750] text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]';
const HOW_ART = 'flex items-center justify-center gap-[8px] mb-[14px] flex-wrap';
const HOW_ARROW = 'text-[color:var(--ap-violet)] grid place-items-center [animation:ap-float-x_2.4s_ease-in-out_infinite]';
const HOW_STEP = 'flex-1 min-w-[96px] flex flex-col items-center text-center gap-[5px] px-[8px] py-[12px] rounded-[16px] bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_7%,transparent)] text-[11px] font-[650] leading-[1.35] [&_span]:w-[36px] [&_span]:h-[36px] [&_span]:rounded-[12px] [&_span]:grid [&_span]:place-items-center [&_span]:text-white [&_span]:[background:var(--ap-grad)]';
const HOW_STEP_GOLD = '[&_span]:[background:linear-gradient(135deg,#F2CE8E,#C9820A)]! [&_span]:text-[#402600]!';
const HOW_STEP_GREEN = '[&_span]:[background:linear-gradient(135deg,#5CC08C,#3AA76D)]!';
const LIST = 'flex flex-col';

const INVITE_TONES = {
  casual: {
    label: 'Casual',
    text: (code, link) => `Hey! I’ve been earning daily with EmotradeX robots. Join me using my code ${code} and let’s grow together: ${link}`,
  },
  family: {
    label: 'Family',
    text: (code, link) => `Para sa pamilya: I’m investing with EmotradeX and earning daily payouts. Sign up with my referral code ${code} so we can track our team together: ${link}`,
  },
  short: {
    label: 'Short',
    text: (code, link) => `Earn daily with robots 🤖 Use code ${code} on EmotradeX: ${link}`,
  },
};

function ReferralDesktop() {
  const { data, loading, error, reload, setData } = useApi('/api/referral');
  const [claiming, setClaiming] = useState(null);
  const [membersTab, setMembersTab] = useState('all');
  const [calcAmount, setCalcAmount] = useState(1500);
  const [inviteTone, setInviteTone] = useState('casual');
  const [howOpen, setHowOpen] = useState(false);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const counts = data.counts || { l1: 0, l2: 0, l3: 0, total: 0 };
  const members = data.members || [];
  const pcts = data.pcts || [0, 0, 0];
  const tiers = data.goals?.tiers || [];
  const link = data.link || '';
  const filteredMembers = membersTab === 'all' ? members : members.filter((m) => m.level === Number(String(membersTab).replace('l', '')));
  const invite = (INVITE_TONES[inviteTone] || INVITE_TONES.casual).text(data.code || '', link);
  const calcValues = pcts.map((p) => (Number(calcAmount) * Number(p || 0)) / 100);
  const calcTotal = calcValues.reduce((s, v) => s + v, 0);

  async function share() {
    const text = `Join me on EmotradeX and meet your robots! Use my referral code ${data.code} when you sign up.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'EmotradeX', text, url: link });
        return;
      }
    } catch {}
    try {
      await navigator.clipboard.writeText(link);
      toast('Referral link copied');
    } catch {
      toast('Copy the referral link above to share it.', 'error');
    }
  }

  async function claim(tier) {
    if (claiming) return;
    setClaiming(tier);
    try {
      const res = await api('/api/referral', { method: 'POST', body: { action: 'claim_goal', tier } });
      if (res.balance != null) publishBalance(res.balance);
      if (res.referral) setData({ ...res.referral, balance: res.balance ?? data.balance, settings: data.settings });
      celebrate({ coins: true, count: 90 });
      toast(`Team goal reward claimed: +${peso(res.amount || 0)}`);
    } catch (err) {
      toast(err.message || 'Could not claim this reward.', 'error');
      reload({ silent: true });
    } finally {
      setClaiming(null);
    }
  }

  return (
    <div>
      <PageHead
        icon="team"
        eyebrow="Invite & earn"
        title="Your team"
        sub="Invite friends with your referral link. Earn commission on up to three levels of your team whenever they hire robots — plus extra rewards when your team hits volume goals."
        actions={
          <>
            <button type="button" className={`${BTN} ${BTN_GHOST} ${BTN_SM}`} onClick={() => setHowOpen(true)}><Icon name="info" size={15} /> How referrals work</button>
            <Link href="/app/activity?cat=commission" className={`${BTN} ${BTN_GHOST} ${BTN_SM}`}><Icon name="history" size={15} /> Commission history</Link>
          </>
        }
      />

      <div className={REF_HERO}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span className={EYEBROW}><Icon name="team" size={13} /> Your referral code</span>
          <h2 className="text-[clamp(22px,2.6vw,30px)] font-[760] tracking-[-.03em] leading-[1.12] mt-[8px] mb-[6px]">Invite friends. Grow your team. Earn together.</h2>
          <p className={SUB}>Share your link or code. Your friend enters it when signing up, and you earn {pcts[0]}% / {pcts[1]}% / {pcts[2]}% commission across levels 1–3.</p>
          <div className={REF_SHARE}>
            <div className={REF_CODE}>
              <small>Referral code</small>
              <b className={MONO}>{data.code}</b>
            </div>
            <CopyButton text={data.code} label="Copy code" className={`${BTN} ${BTN_SOFT}`} />
          </div>
          <div className={COPY_ROW} style={{ marginTop: 10 }}>
            <input className={COPY_INPUT} readOnly value={link} aria-label="Referral link" onFocus={(e) => e.target.select()} />
            <CopyButton text={link} label="Copy link" className={`${BTN} ${BTN_PRIMARY}`} />
          </div>
        </div>
        <div className={REF_ART} aria-hidden="true">
          <span className={`${REF_BUBBLE} left-[2px] top-[10px] text-[color:var(--ap-gold)]`}><Icon name="gift" size={20} /></span>
          <span className={`${REF_BUBBLE} right-0 bottom-[12px] text-[color:var(--ap-green)]`}><Icon name="cash" size={20} /></span>
          <img src="/robots/nova.svg" alt="" style={{ width: 132, height: 143 }} />
        </div>
      </div>

      <div className={`${CARD} ${PAD} mb-[16px]`}>
        <div className={`${CARD_H} mb-[10px]!`} style={{ marginBottom: 10 }}>
          <h3><Icon name="share" size={17} /> Quick invite message</h3>
          <div className={INVITE_TABS} role="tablist" aria-label="Invite message tone">
            {Object.entries(INVITE_TONES).map(([k, t]) => (
              <button key={k} type="button" role="tab" aria-selected={inviteTone === k} className={`${INVITE_TAB}${inviteTone === k ? ` ${INVITE_TAB_ON}` : ''}`} onClick={() => setInviteTone(k)}>{t.label}</button>
            ))}
          </div>
        </div>
        <div className={INVITE_BODY}>
          <div key={inviteTone} className={INVITE_MSG}>{invite}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <CopyButton text={invite} label="Copy message" className={`${BTN} ${BTN_PRIMARY}`} />
            <button type="button" className={`${BTN} ${BTN_GHOST}`} onClick={share}><Icon name="share" size={15} /> Share link</button>
          </div>
        </div>
      </div>

      <div className={STATS}>
        <div className={STAT}><span className={STAT_IC}><Icon name="team" size={19} /></span><span className={STAT_TX}><small>Team members</small><b><AnimatedNumber value={Number(counts.total || 0)} duration={720} /></b></span></div>
        <div className={STAT}><span className={`${STAT_IC} ${STAT_IC_SKY}`}><Icon name="users" size={19} /></span><span className={STAT_TX}><small>Team volume</small><b><AnimatedNumber value={Number(data.team_volume || 0)} format={(n) => peso(n, { decimals: 0 })} duration={760} /></b></span></div>
        <div className={STAT}><span className={`${STAT_IC} ${STAT_IC_GOLD}`}><Icon name="cash" size={19} /></span><span className={STAT_TX}><small>Commission earned</small><b><AnimatedNumber value={Number(data.commissions || 0)} format={(n) => peso(n)} duration={800} /></b></span></div>
        <div className={STAT}><span className={`${STAT_IC} ${STAT_IC_MINT}`}><Icon name="wallet" size={19} /></span><span className={STAT_TX}><small>Wallet balance</small><b><AnimatedNumber value={Number(data.balance || 0)} format={(n) => peso(n)} duration={840} /></b></span></div>
      </div>

      <div className={`${GRID_THREE} mb-[16px]`} style={{ marginBottom: 16 }}>
        {[pcts[0], pcts[1], pcts[2]].map((pct, i) => (
          <div key={i} className={`${CARD} ${PAD} ${REF_LEVEL}`}>
            <span className={`${ROW_IC} ${i === 0 ? ROW_IC_VIOLET : i === 1 ? ROW_IC_SKY : ROW_IC_MINT}`}><Icon name="users" size={18} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>Level {i + 1} · {pct}% commission</b>
              <small>{i === 0 ? 'Friends who signed up with your code' : i === 1 ? 'Members invited by your level 1' : 'Members invited by your level 2'}</small>
            </div>
            <span className={`${CHIP_VIOLET} flex-none`}>{counts[`l${i + 1}`] || 0}</span>
          </div>
        ))}
      </div>

      {/* Commission calculator */}
      <section className={REF_CALC} aria-label="Commission calculator">
        <div className={CALC_HEAD}>
          <div>
            <small>Quick estimate</small>
            <h3>How much can you earn?</h3>
            <p>Pick a hire amount to see your 3-level commission at {pcts[0]}% / {pcts[1]}% / {pcts[2]}%.</p>
          </div>
          <span className={CHIP_VIOLET}><Icon name="cash" size={12} /> Total {peso(calcTotal)}</span>
        </div>
        <div className={CALC_AMTS} role="group" aria-label="Calculator amount">
          {CALC_AMOUNTS.map((amt) => (
            <button key={amt} type="button" className={`${TIER_BTN}${calcAmount === amt ? ` ${TIER_BTN_ON}` : ''}`} aria-pressed={calcAmount === amt} onClick={() => setCalcAmount(amt)}>
              {peso(amt, { decimals: 0 })}
            </button>
          ))}
        </div>
        <div className={CALC_TREE}>
          <div className={`${TREE_NODE} ${TREE_NODE_YOU}`}>
            <span className={TREE_ICO}><Icon name="user" size={16} /></span>
            <div>
              <b>You</b>
              <small>Invite friends who hire {peso(calcAmount, { decimals: 0 })}</small>
            </div>
          </div>
          <div className={TREE_LINES} aria-hidden="true"><i className="left-[16.6%]" /><i className="left-[50%]" /><i className="left-[83.4%]" /></div>
          <div className={TREE_ROW}>
            {calcValues.map((v, i) => (
              <div key={i} className={TREE_ROW_NODE}>
                <span className={TREE_LVL}><Icon name="users" size={11} /> Level {i + 1} · {pcts[i]}%</span>
                <span key={`${calcAmount}-${i}`} className={`${TREE_VAL}${i === 1 ? ' text-[#B9512C]!' : i === 2 ? ' text-[#3AA76D]!' : ''}`}>
                  <AnimatedNumber value={v} format={(n) => peso(n)} duration={560} />
                </span>
                <small>{i === 0 ? 'Direct invite' : i === 1 ? 'Their invite' : 'Extended team'}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className={SECTION_HEAD}>
        <h2><Icon name="trophy" size={18} /> Team goals</h2>
        <small style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>Team volume: {peso(data.team_volume || 0, { decimals: 0 })}</small>
      </div>
      {data.goals?.enabled && tiers.length ? (
        <div className={`${GOAL_GRID} mb-[18px]`} style={{ marginBottom: 18 }}>
          {tiers.map((t) => (
            <div key={t.tier} className={`${GOAL_CARD}${t.claimed ? ` ${GOAL_CLAIMED}` : t.ready ? ` ${GOAL_READY}` : ''}`}>
              <div className={GOAL_TOP}>
                <span className={`${ROW_IC} ${ROW_IC_GOLD}`}><Icon name="trophy" size={17} /></span>
                <span className={`${CHIP} ${CHIP_GOLD}`}>Tier {t.tier}</span>
              </div>
              <div className={GOAL_AMT}>
                <b>{peso(t.reward, { decimals: 0 })}</b>
                <small>reward</small>
              </div>
              <div className={GOAL_PROG}>
                <div className={PROG_ROW}><span>Target {peso(t.target, { decimals: 0 })}</span><b>{t.progress}%</b></div>
                <div className={t.claimed ? PROGRESS_GREEN : PROGRESS_GOLD}><i style={{ width: `${Math.max(3, t.progress)}%` }} /></div>
              </div>
              {t.claimed ? (
                <span className={`${CHIP} ${CHIP_OK} self-start`}><Icon name="check" size={12} /> Claimed</span>
              ) : t.ready ? (
                <button type="button" className={`${BTN} ${BTN_GOLD} ${BTN_SM} ${BTN_BLOCK}`} onClick={() => claim(t.tier)} disabled={claiming === t.tier}>
                  {claiming === t.tier ? <Spinner label="Claiming…" small /> : <><Icon name="gift" size={15} /> Claim {peso(t.reward, { decimals: 0 })}</>}
                </button>
              ) : (
                <span className={MINI_NOTE}>Needs {peso(Math.max(0, t.target - (data.team_volume || 0)), { decimals: 0 })} more team volume</span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className={`${BANNER_INFO} mb-[18px]`} style={{ marginBottom: 18 }}><Icon name="info" size={17} /><span>Team goal rewards aren’t running right now. Keep inviting friends — commissions still count on every hire.</span></div>
      )}

      <div className={GRID_TWO} style={{ alignItems: 'start' }}>
        <div className={`${CARD} ${PAD}`}>
          <div className={CARD_H}>
            <h3><Icon name="users" size={17} /> Team members</h3>
            <small>{members.length} total</small>
          </div>
          <div style={{ marginBottom: 12 }}>
            <Segmented
              ariaLabel="Filter team members"
              value={membersTab}
              onChange={setMembersTab}
              options={[
                { id: 'all', label: 'All', count: counts.total || 0 },
                { id: 'l1', label: 'Level 1', count: counts.l1 || 0 },
                { id: 'l2', label: 'Level 2', count: counts.l2 || 0 },
                { id: 'l3', label: 'Level 3', count: counts.l3 || 0 },
              ]}
            />
          </div>
          {filteredMembers.length ? (
            <div className={LIST}>
              {filteredMembers.map((m) => (
                <div key={`${m.level}-${m.username}`} className={ROW}>
                  <span className={`${ROW_IC} ${m.active ? ROW_IC_MINT : ROW_IC_SLATE}`}><Icon name="user" size={17} /></span>
                  <span className={ROW_TX}>
                    <b>{m.full_name || nicePhone(m.username)}</b>
                    <small>{nicePhone(m.username)} · joined {fmtDate(m.joined_at, { year: false })}</small>
                  </span>
                  <span className={ROW_AMT}>
                    <b>{peso(m.invested || 0, { decimals: 0 })}</b>
                    <small><span className={`${CHIP} ${m.active ? CHIP_OK : CHIP_SLATE}`} style={{ height: 20, fontSize: 10 }}>L{m.level} · {m.active ? 'Active' : 'Invited'}</span></small>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="team"
              title={members.length ? 'No members at this level yet' : 'Your team is waiting to grow'}
              text={members.length ? 'Switch levels to see your other invited members.' : 'Share your referral link with friends. When they sign up and hire robots, they’ll appear here and you’ll start earning commission.'}
            >
              <button type="button" className={`${BTN} ${BTN_PRIMARY} ${BTN_SM}`} onClick={share}><Icon name="share" size={15} /> Share my link</button>
            </EmptyState>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className={`${CARD} ${PAD}`}>
            <div className={CARD_H}><h3><Icon name="trophy" size={17} /> Top referrers</h3><small>This month</small></div>
            {(data.leaderboard || []).length ? (
              <div className={LIST}>
                {data.leaderboard.map((r) => (
                  <div key={`${r.rank}-${r.username}`} className={ROW}>
                    <span className={`${ROW_IC} ${r.rank === 1 ? ROW_IC_GOLD : r.rank === 2 ? ROW_IC_SKY : r.rank === 3 ? ROW_IC_PINK : ROW_IC_SLATE}`}><b style={{ fontSize: 13 }}>{r.rank}</b></span>
                    <span className={ROW_TX}><b>{nicePhone(r.username)}</b><small>{r.invites} invite{r.invites === 1 ? '' : 's'}</small></span>
                    <span className={CHIP_VIOLET}>#{r.rank}</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon="trophy" title="No referrers yet" text="Be the first on the leaderboard — invite a friend today." />
            )}
          </div>
          <div className={`${CARD} ${PAD} ${TINT}`}>
            <div className={CARD_H}>
              <h3><Icon name="info" size={17} /> How commissions work</h3>
              <button type="button" className={LINK} style={{ background: 'none', border: 0, cursor: 'pointer', font: 'inherit', fontSize: 12 }} onClick={() => setHowOpen(true)}>See guide</button>
            </div>
            <div className={STEPS}>
              <div className={STEP}><span className={STEP_N}>1</span><div><b>Share your code or link</b><p>Friends enter your code on the sign-up page, or open your link directly.</p></div></div>
              <div className={STEP}><span className={STEP_N}>2</span><div><b>They hire robots</b><p>You earn {pcts[0]}% of the hire amount on level 1, {pcts[1]}% on level 2 and {pcts[2]}% on level 3 — credited instantly to your wallet.</p></div></div>
              <div className={STEP}><span className={STEP_N}>3</span><div><b>Unlock team goals</b><p>When your team’s combined robot investment reaches a goal target, claim the reward from the Team goals cards above.</p></div></div>
            </div>
          </div>
        </div>
      </div>

      <Modal open={howOpen} onClose={() => setHowOpen(false)} title="How referrals work" sub="Three levels — one growing team">
        <div className={HOW_ART} aria-hidden="true">
          <div className={HOW_STEP}><span><Icon name="share" size={17} /></span>Share your link</div>
          <div className={HOW_ARROW}><Icon name="arrowRight" size={16} /></div>
          <div className={`${HOW_STEP} ${HOW_STEP_GOLD}`}><span><Icon name="user" size={17} /></span>Friend signs up</div>
          <div className={HOW_ARROW}><Icon name="arrowRight" size={16} /></div>
          <div className={`${HOW_STEP} ${HOW_STEP_GREEN}`}><span><Icon name="cash" size={17} /></span>Friend hires &amp; you earn</div>
        </div>
        <div className={STEPS} style={{ marginBottom: 14 }}>
          <div className={STEP}><span className={STEP_N}>1</span><div><b>Your friend uses your code at sign-up</b><p>They become your Level 1 member for life.</p></div></div>
          <div className={STEP}><span className={STEP_N}>2</span><div><b>You earn on every robot hire</b><p>{pcts[0]}% on Level 1, {pcts[1]}% on Level 2 (invited by your L1) and {pcts[2]}% on Level 3 (invited by your L2). Commission lands in your wallet instantly.</p></div></div>
          <div className={STEP}><span className={STEP_N}>3</span><div><b>Hit team volume goals</b><p>Your team’s combined robot investments raise your team volume. Claim cash rewards from the Team goals section as each tier unlocks.</p></div></div>
        </div>
        <button type="button" className={`${BTN} ${BTN_PRIMARY} ${BTN_BLOCK}`} onClick={() => setHowOpen(false)}>Got it</button>
      </Modal>
    </div>
  );
}

export default function ReferralPage() {
  const isMobile = useIsMobile();
  if (isMobile) return <ReferralMobile />;
  return <ReferralDesktop />;
}
