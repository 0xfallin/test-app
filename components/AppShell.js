'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Brand from './Brand.js';
import Icon from './icons.js';
import Robot from './Robot.js';
import { api, toast, celebrate, AnimatedNumber, ConfettiHost, Modal, Spinner } from './ui.js';
import { peso, nicePhone } from '../lib/format.js';
import { ROBOT_META } from '../lib/catalog.js';
import useIsMobile from './useIsMobile.js';
import { cn } from '../lib/utils.js';
import { MSVG } from './mobile/msvgs.js';
import { SHELL_ART } from './mobile/shellArt.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });

const NAV = [
  {
    label: 'Main', items: [
      { href: '/app', label: 'Home', icon: 'home', exact: true },
      { href: '/app/bots', label: 'Robots', icon: 'bot' },
      { href: '/app/positions', label: 'My fleet', icon: 'fleet' },
      { href: '/app/activity', label: 'Activity', icon: 'activity' },
    ],
  },
  {
    label: 'Earn more', items: [
      { href: '/app/referral', label: 'Team', icon: 'team' },
      { href: '/app/checkin', label: 'Daily check-in', icon: 'checkin' },
      { href: '/app/capsules', label: 'Lucky capsule', icon: 'capsule' },
      { href: '/app/giftcode', label: 'Gift code', icon: 'gift' },
    ],
  },
  {
    label: 'Wallet', items: [
      { href: '/app/topup', label: 'Top up', icon: 'topup' },
      { href: '/app/withdraw', label: 'Withdraw', icon: 'withdraw' },
      { href: '/app/withdraw/history', label: 'Withdraw history', icon: 'history' },
      { href: '/app/payout', label: 'Payout wallets', icon: 'bank' },
    ],
  },
  {
    label: 'More', items: [
      { href: '/app/notifications', label: 'Notifications', icon: 'bell', badgeKey: 'notifications' },
      { href: '/app/support', label: 'Support', icon: 'support' },
      { href: '/app/download', label: 'Get the app', icon: 'download' },
      { href: '/app/account', label: 'Account', icon: 'user' },
    ],
  },
];

const LABELS = {
  home: 'Home', robots: 'Robots', fleet: 'My fleet', topup: 'Top up', account: 'Account', main: 'Main', earn: 'Earn more', wallet: 'Wallet', more: 'More', logout: 'Sign out', admin: 'Admin panel', hide: 'Hide balance', show: 'Show balance',
};

const TITLES = [
  ['/app/account/password', 'Change password'],
  ['/app/account/profile', 'Edit profile'],
  ['/app/account/email', 'Recovery email'],
  ['/app/account', 'Account'],
  ['/app/withdraw/history', 'Withdraw history'],
  ['/app/withdraw', 'Withdraw'],
  ['/app/payout', 'Payout wallets'],
  ['/app/topup', 'Top up'],
  ['/app/positions/', 'Robot details'],
  ['/app/positions', 'My fleet'],
  ['/app/bots/', 'Robot details'],
  ['/app/bots', 'Robots'],
  ['/app/checkin', 'Daily check-in'],
  ['/app/capsules', 'Lucky capsule'],
  ['/app/giftcode', 'Gift code'],
  ['/app/referral', 'Team'],
  ['/app/activity', 'Activity'],
  ['/app/notifications', 'Notifications'],
  ['/app/support', 'Support'],
  ['/app/download', 'Get the app'],
  ['/app', 'Home'],
];

const CHAT_QUICK = ['How do I top up?', 'How do withdrawals work?', 'How do robots pay?'];
const CLEAN_AUTO = (s) => String(s || '').replace(/^\[Auto\]\s*/, '');

const TOGGLE_ICO = 'inline-grid place-items-center [animation:ap-pop_.4s_cubic-bezier(.16,1.3,.3,1)_both]';
const AVATAR = `inline-grid place-items-center rounded-full overflow-hidden flex-none bg-[radial-gradient(circle_at_50%_25%,#F9F4EF,#F5EDE6_60%,#F0E3D7)] border border-[color-mix(in_srgb,#E0957A_30%,transparent)] dark:bg-[radial-gradient(circle_at_50%_25%,#563827,#3B271B_62%,#2C1D14)] [&_img]:w-[128%] [&_img]:h-[128%] [&_img]:object-contain [&_img]:block [&_img]:[transform:translateY(7%)]`;
const ICON_BTN = 'relative overflow-hidden w-[38px] h-[38px] rounded-[12px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_82%,transparent)] text-ink inline-grid place-items-center cursor-pointer flex-none [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] hover:[transform:translateY(-1px)] active:[transform:scale(.97)] disabled:opacity-50 disabled:cursor-default';
const WALLET_BTN = 'relative overflow-hidden inline-flex items-center justify-center gap-[5px] h-[34px] rounded-[11px] text-[12.5px] font-[650] text-[#1B120C] bg-[linear-gradient(135deg,#EFC8B9,#E4A28A)] [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:brightness-[1.04] active:[transform:scale(.97)] last:text-[#FAF6F2] last:bg-[rgba(255,255,255,.1)] last:border last:border-[rgba(255,255,255,.16)]';
const WALLET_AMT = 'relative z-[1] text-[26px] font-[750] tracking-[-.035em] m-[8px_0_12px] tabular-nums';
const NAV_LINK = 'group relative overflow-hidden flex items-center gap-[10px] min-h-10 p-[8px_10px] rounded-[12px] text-[13.5px] [transition:background_.15s,color_.15s,transform_.15s] active:[transform:scale(.97)]';
const NAV_LINK_OFF = 'font-[550] text-[color:var(--ap-muted,#7F5647)] hover:bg-[color-mix(in_srgb,var(--ap-ink)_6%,transparent)] hover:text-ink';
const NAV_LINK_ON = `bg-[linear-gradient(135deg,rgba(213,113,76,.17),rgba(212,155,126,.16))] text-ink font-bold [box-shadow:inset_0_0_0_1px_rgba(221,140,110,.18)] after:content-[''] after:absolute after:right-2 after:top-1/2 after:w-[6px] after:h-[6px] after:-mt-[3px] after:rounded-full after:bg-[var(--ap-violet)] after:[box-shadow:0_0_0_4px_var(--ap-violet-soft)] after:[animation:ap-soft-pulse_2.4s_ease-in-out_infinite] dark:after:bg-[#ECD4C8]`;
const NAV_ICO = 'w-7 h-7 rounded-[9px] grid place-items-center flex-none [transition:background_.2s_ease,color_.2s_ease,box-shadow_.2s_ease,transform_.2s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]';
const NAV_ICO_OFF = 'text-muted bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] group-hover:text-ink';
const NAV_ICO_ON = 'text-white bg-[var(--ap-grad)] [box-shadow:0_8px_18px_-8px_rgba(221,140,110,.8)] group-hover:text-white';
const DOCK_BTN = 'relative overflow-hidden w-14 flex flex-col items-center gap-[3px] px-[2px] pt-2 pb-[7px] border-0 rounded-[18px] bg-transparent text-ink text-[9.5px] font-bold tracking-[.01em] cursor-pointer no-underline [transition:background_.18s_ease,transform_.18s_ease] hover:bg-[var(--ap-violet-soft)] hover:[transform:translateY(-2px)]';
const DOCK_IC = 'relative w-[34px] h-[34px] grid place-items-center rounded-full';
const CHAT_AV = 'w-[26px] h-[26px] rounded-full grid place-items-center bg-[var(--ap-violet-soft)] text-[var(--ap-violet)] flex-none max-[1023.98px]:w-7 max-[1023.98px]:h-7 max-[1023.98px]:rounded-lg max-[1023.98px]:bg-[var(--surface-2)] max-[1023.98px]:text-[11px] max-[1023.98px]:font-semibold max-[1023.98px]:text-[var(--accent)] max-[1023.98px]:uppercase';
const CHAT_QUICK_BTN = 'flex-none border border-[color-mix(in_srgb,var(--ap-violet)_20%,transparent)] bg-[var(--ap-violet-soft)] text-[var(--ap-violet)] rounded-full p-[5px_10px] text-[10.5px] font-[650] cursor-pointer [transition:background_.15s_ease,transform_.15s_ease] hover:bg-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] hover:[transform:translateY(-1px)]';
const TOP10_TAB = 'flex-1 border-0 rounded-full h-[34px] [font-family:inherit] text-[12px] font-[650] cursor-pointer [transition:background_.18s_ease,color_.18s_ease,box-shadow_.18s_ease]';
const TOP10_TAB_ON = 'bg-[var(--surface,#fff)] text-ink [box-shadow:0_4px_12px_-6px_rgba(46,30,20,.3)]';
const TOP10_TAB_OFF = 'bg-transparent text-muted';
const TOP10_ROW = `flex items-center gap-[10px] p-[9px_6px] rounded-[12px] [&+&]:border-t [&+&]:border-[color-mix(in_srgb,var(--ap-ink)_6%,transparent)] [&:nth-child(1)_.rank]:bg-[linear-gradient(135deg,#F6D8A8,#E6A23C)] [&:nth-child(1)_.rank]:text-[#5A3600] [&:nth-child(2)_.rank]:bg-[linear-gradient(135deg,#F6EFE8,#DBC2B9)] [&:nth-child(2)_.rank]:text-[#5C4233] [&:nth-child(3)_.rank]:bg-[linear-gradient(135deg,#F6E7DF,#E9A078)] [&:nth-child(3)_.rank]:text-[#5A2D12]`;

/* ---------- Mobile shell (rendered below 1024px only) ---------- */
const M_NAV = `sticky top-0 z-[14]`;
const M_TOP = `flex items-center gap-[12px] h-[58px] px-[14px] py-[8px] bg-[rgba(var(--s0-rgb),.97)] [border-bottom:1px_solid_var(--line)] max-[380px]:gap-[8px] max-[380px]:px-[10px]`;
const M_TOP_R = `ml-auto flex items-center gap-[6px] flex-none max-[380px]:gap-[4px]`;
const M_BRAND = `group inline-flex items-center gap-[10px] font-[750] text-[20px] tracking-[-.02em] text-[color:var(--fg)]`;
const M_BRAND_TOP = `group inline-flex items-center gap-[10px] font-[750] text-[20px] tracking-[-.02em] text-[color:var(--fg)] min-w-0 flex-[0_1_auto] max-[420px]:gap-[7px]`;
const M_BOTMARK = `flex-none overflow-visible object-contain select-none [filter:drop-shadow(0_2px_4px_rgba(50,32,22,.14))] dark:[filter:drop-shadow(0_0_10px_rgba(var(--acc-rgb),.45))] transition-transform duration-[350ms] ease-[cubic-bezier(.34,1.56,.64,1)] motion-safe:group-hover:translate-y-[-2px] motion-safe:group-hover:-rotate-4 motion-safe:group-hover:scale-[1.06]`;
const M_BOTMARK_TOP = `flex-none overflow-visible object-contain select-none [filter:drop-shadow(0_2px_4px_rgba(50,32,22,.14))] dark:[filter:drop-shadow(0_0_10px_rgba(var(--acc-rgb),.45))] transition-transform duration-[350ms] ease-[cubic-bezier(.34,1.56,.64,1)] motion-safe:group-hover:translate-y-[-2px] motion-safe:group-hover:-rotate-4 motion-safe:group-hover:scale-[1.06] max-[420px]:w-[30px] max-[420px]:h-[30px]`;
const M_WORD = `block relative flex-none aspect-[539/96] leading-[0]`;
const M_WORD_TOP = `block relative flex-[0_1_auto] min-w-0 aspect-[539/96] leading-[0] max-[420px]:h-[15px]! max-[420px]:w-auto! max-[340px]:hidden`;
const M_WORD_IMG = `block w-full h-full object-contain select-none`;
const M_WORD_L = `block w-full h-full object-contain select-none`;
const M_WORD_D = `hidden w-full h-full object-contain select-none`;
const M_WALLET = `inline-flex items-center gap-[7px] h-[38px] py-0 pl-[5px] pr-[13px] rounded-[999px] border border-[rgba(216,123,90,.22)] bg-transparent bg-[linear-gradient(110deg,#FAF6F3,#F8F1EB)] text-[#67432E]! text-[15px]! leading-[inherit] [font-family:inherit] cursor-pointer [box-shadow:0_8px_16px_-10px_rgba(216,123,90,.55),inset_0_1px_0_rgba(255,255,255,.9)] transition-transform duration-150 active:scale-[.96] dark:border-[rgba(230,171,149,.4)] dark:bg-[linear-gradient(110deg,#432C1E,#5A3A28)] dark:text-[#F7F1EB]! dark:[box-shadow:0_8px_16px_-10px_rgba(0,0,0,.6),inset_0_1px_0_rgba(255,255,255,.06)]`;
const M_WALLET_I = `relative w-[28px] h-[28px] rounded-[50%] grid place-items-center flex-none bg-[radial-gradient(circle_at_35%_30%,#FFF3B0,#FFD34D_50%,#E89A00)] [box-shadow:inset_0_1px_1px_rgba(255,255,255,.7),inset_0_-2px_3px_rgba(184,116,0,.28)]`;
const M_WALLET_B = `text-[15px] font-extrabold [font-feature-settings:'tnum'] [font-variant-numeric:tabular-nums] tracking-[-.01em]`;
const M_NB = `relative w-[36px] h-[36px] rounded-[50%] inline-grid place-items-center border border-line bg-surface text-[color:var(--fg)] cursor-pointer`;
const M_ME = `inline-flex leading-[0] rounded-[50%]`;
const M_AVT = `relative flex-none block overflow-hidden isolate aspect-square leading-[0] rounded-[50%] object-cover [background:radial-gradient(90%_80%_at_50%_35%,color-mix(in_srgb,var(--av-a)_38%,#3E281C)_0,#312016_60%,#1F140E_100%)] [box-shadow:inset_0_0_0_2px_color-mix(in_srgb,var(--av-a)_70%,transparent)]`;
const M_AVT_IN = `absolute left-[-12.5%] top-[-5%] w-[125%] pointer-events-none [&_.rb-svg]:w-full! [&_.rb-svg]:h-auto! [&_.rb-wrap]:w-full! [&_.rb-wrap]:h-auto! [&_.rb-shadow]:hidden [&_*]:[animation:none]! motion-safe:[&_.rb-blink]:[animation:rb-blink_4.4s_infinite]!`;
const M_SCRIM = `fixed inset-x-0 -top-[240px] -bottom-[240px] z-[65] bg-[rgba(23,17,14,.5)] backdrop-blur-[2px] opacity-0 pointer-events-none transition-opacity duration-[250ms] ease-[ease]`;
const M_SCRIM_ON = `opacity-100 pointer-events-auto`;
const M_VPROBE = `fixed top-0 bottom-0 left-0 w-0 invisible pointer-events-none`;
const M_PANEL = `fixed top-0 -bottom-[100px] left-0 z-[70] w-[min(300px,86vw)] flex flex-col gap-[14px] pr-[14px] pt-[calc(16px_+_env(safe-area-inset-top,0px))] pb-[calc(112px_+_env(safe-area-inset-bottom,0px))] pl-[calc(14px_+_env(safe-area-inset-left,0px))] [border-right:1px_solid_var(--line)] bg-surface overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:thin] [scrollbar-color:var(--line-2)_transparent] [-webkit-overflow-scrolling:touch] [box-shadow:0_-240px_0_0_var(--surface),0_240px_0_0_var(--surface),0_30px_80px_-20px_rgba(0,0,0,.5)] before:content-[''] before:absolute before:inset-[0_0_auto_0] before:h-[220px] before:pointer-events-none before:bg-[radial-gradient(120%_100%_at_0_0,rgba(198,242,60,.16),rgba(198,242,60,0)_60%)] dark:before:bg-[radial-gradient(120%_100%_at_0_0,rgba(182,230,42,.1),rgba(182,230,42,0)_60%)] [&>*]:relative [@media(max-height:720px)]:gap-[10px] [@media(max-height:720px)]:pt-[calc(12px_+_env(safe-area-inset-top,0px))] motion-reduce:[transition:none]!`;
const M_PANEL_OPEN = `translate-x-0 visible [transition:transform_.3s_cubic-bezier(.16,1,.3,1),visibility_0s]`;
const M_PANEL_CLOSED = `-translate-x-[104%] invisible [transition:transform_.3s_cubic-bezier(.16,1,.3,1),visibility_0s_linear_.3s]`;
const M_BRANDROW = `relative flex items-center justify-between gap-[10px] px-[6px] pt-[2px] pb-0 min-h-[36px] flex-none`;
const M_BRANDFULL = `flex min-w-0`;
const M_CLOSE = `w-[34px] h-[34px] rounded-[50%] border border-line bg-surface-2 text-[color:var(--fg)] grid place-items-center cursor-pointer transition-[background,border-color] duration-150 hover:bg-[var(--fill-2)] hover:border-[var(--line-2)]`;
const M_USER = `relative flex items-center gap-[6px] p-[7px] border border-line rounded-[16px] bg-[rgba(var(--s0-rgb),.72)] [box-shadow:0_1px_2px_rgba(23,17,14,.04),0_10px_24px_-18px_rgba(23,17,14,.25)] flex-none`;
const M_USER_ME = `group flex flex-[1_1] min-w-0 items-center gap-[10px] p-[3px_4px_3px_3px] rounded-[11px] text-[color:var(--fg)] no-underline transition-[background] duration-150 hover:bg-[var(--fill-1)]`;
const M_USER_AV = `flex-none grid place-items-center w-[44px] h-[44px] rounded-[50%] p-[2px] bg-surface [box-shadow:0_0_0_1.5px_rgba(var(--acc-rgb),.55)] group-hover:[box-shadow:0_0_0_2px_var(--accent)]`;
const M_USER_T = `min-w-0 grid gap-[1px]`;
const M_USER_T_SMALL = `inline-flex items-center gap-[2px] text-[11.5px] text-[color:var(--dim)] whitespace-nowrap transition-[color] duration-150 group-hover:text-[color:var(--fg2)] [&_svg]:transition-transform [&_svg]:duration-[180ms] [&_svg]:ease-[var(--an-ease)] group-hover:[&_svg]:translate-x-[2px]`;
const M_OUT = `w-[38px] h-[38px] flex-none grid place-items-center border border-transparent rounded-[11px] bg-transparent text-[color:var(--muted)]! cursor-pointer transition-[background,color,border-color] duration-150 hover:bg-[var(--bad-bg)] hover:text-[var(--bad-ink)] hover:border-[var(--bad-line)]`;
const M_LIST = `relative grid gap-[16px] flex-[0_1_auto] min-h-[120px] content-start overflow-x-hidden overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] [scrollbar-width:none] mx-[-4px] px-[4px] pb-[4px] [&::-webkit-scrollbar]:hidden [@media(max-height:720px)]:gap-[10px]`;
const M_PILL = `absolute left-0 right-0 top-0 z-0 rounded-[12px] pointer-events-none bg-[rgba(198,242,60,.22)] [box-shadow:inset_0_0_0_1px_rgba(var(--acc-rgb),.32)] transition-[transform,opacity] duration-[340ms] ease-[var(--an-ease)] dark:bg-[rgba(182,230,42,.13)]`;
const M_GROUP = `grid gap-[4px]`;
const M_SEC = `block px-[12px] [font-family:var(--font-mono),monospace] text-[10px] tracking-[.14em] uppercase text-[color:var(--dim)] select-none whitespace-nowrap overflow-hidden`;
const M_UL = `list-none m-0 p-0 grid gap-[2px] w-full`;
const M_LINK = `group relative z-[1] flex items-center gap-[12px] w-full min-h-[46px] p-[10px_12px] rounded-[12px] text-[14.5px] font-medium text-[color:var(--muted)]! no-underline whitespace-nowrap transition-[color,background] duration-150 touch-manipulation [-webkit-tap-highlight-color:transparent] select-none hover:text-[color:var(--fg)] hover:bg-[var(--fill-1)] active:scale-[.985] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:-outline-offset-2 [@media(max-height:720px)]:min-h-[42px] [@media(max-height:720px)]:py-[8px]`;
const M_LINK_ON = `text-[color:var(--fg)]! font-semibold bg-transparent`;
const M_IC = `flex-none w-[24px] h-[24px] rounded-[8px] block opacity-[.82] [filter:saturate(.85)] [transition:opacity_.15s,filter_.15s,transform_.18s_var(--an-ease),box-shadow_.18s]`;
const M_IC_HOVER = `group-hover:opacity-100 group-hover:[filter:none] group-hover:translate-y-[-1px]`;
const M_IC_ON = `opacity-100 [filter:none] [box-shadow:0_6px_14px_-6px_rgba(140,200,0,.85)]`;
const M_LBL = `min-w-0 overflow-hidden text-ellipsis`;
const M_SUPPORT = `relative z-[1] flex items-center gap-[12px] w-full min-h-[46px] p-[10px_12px] [border:0] rounded-[12px] bg-transparent [font-family:inherit] text-[14.5px]! leading-[inherit] font-medium text-[color:var(--muted)]! text-left cursor-pointer whitespace-nowrap transition-[color,background] duration-150 touch-manipulation hover:text-[color:var(--fg)] hover:bg-[var(--fill-1)] active:scale-[.985] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:-outline-offset-2 [@media(max-height:720px)]:min-h-[42px] [@media(max-height:720px)]:py-[8px]`;
const M_SUP_IC = `flex-none w-[24px] h-[24px] rounded-[8px] grid place-items-center text-[#17110E] bg-[linear-gradient(160deg,#E2FF7A,#D5714C)] [box-shadow:0_6px_14px_-8px_rgba(140,200,0,.85)]`;
const M_DL = `relative z-[1] isolate overflow-hidden flex items-center gap-[11px] w-full min-h-[58px] mt-auto p-[9px_12px_9px_9px] border border-[rgba(182,230,42,.35)] rounded-[16px] bg-transparent bg-[linear-gradient(135deg,#14614E,#D87B5A_55%,#0B3B30)] text-[#F4FBE6]! text-left cursor-pointer whitespace-nowrap touch-manipulation [-webkit-tap-highlight-color:transparent] [box-shadow:0_12px_26px_-16px_rgba(15,77,62,.9),inset_0_1px_0_rgba(255,255,255,.12)] [transition:transform_.15s_var(--an-ease),box-shadow_.2s,filter_.2s] hover:brightness-[1.06] hover:[box-shadow:0_16px_30px_-16px_rgba(15,77,62,1),inset_0_1px_0_rgba(255,255,255,.16)] active:scale-[.985] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 after:content-[''] after:absolute after:inset-0 after:z-[-1] after:pointer-events-none after:bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,.22)_50%,transparent_65%)] after:translate-x-[-120%] after:[animation:an-dl-shine_6s_ease-in-out_1.2s_infinite] dark:border-[rgba(226,255,122,.6)] dark:bg-[linear-gradient(135deg,#E2FF7A,#E39F86_45%,#A9DA22)] dark:text-[#17110E]! dark:[box-shadow:0_12px_28px_-16px_rgba(182,230,42,.8),inset_0_1px_0_rgba(255,255,255,.5)] dark:hover:[box-shadow:0_16px_32px_-14px_rgba(182,230,42,.9),inset_0_1px_0_rgba(255,255,255,.5)] dark:after:bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,.5)_50%,transparent_65%)] motion-reduce:after:hidden motion-reduce:after:[animation:none] motion-reduce:[transition:none]`;
const M_DL_IC = `flex-none w-[40px] h-[40px] rounded-[11px] overflow-hidden leading-[0] [box-shadow:0_0_0_1px_rgba(182,230,42,.55),0_6px_14px_-6px_rgba(0,0,0,.5)] dark:[box-shadow:0_0_0_1px_rgba(23,17,14,.25),0_6px_14px_-6px_rgba(0,0,0,.45)] [&_img]:w-full [&_img]:h-full [&_img]:object-cover [&_img]:block`;
const M_DL_TX = `grid gap-[1px] min-w-0 flex-[1_1]`;
const M_DL_TX_B = `text-[14.5px] font-bold tracking-[-.01em]`;
const M_DL_TX_SM = `text-[11.5px] font-medium text-[#D5714C] opacity-[.95] dark:text-[#24411A]`;
const M_DL_AR = `flex-none w-[28px] h-[28px] rounded-[50%] grid place-items-center bg-[#D5714C] text-[#17110E] dark:bg-[#17110E] dark:text-[#E39F86]`;
const M_TOOLS = `grid grid-cols-1 flex-none min-w-0 items-center justify-between gap-[4px] p-0 bg-transparent [box-shadow:none] mt-0 pt-[8px] [border-top:1px_solid_var(--line)] rounded-none [@media(max-height:620px)]:grid-cols-[minmax(0,1fr)_auto] [@media(max-height:620px)]:items-center`;
const M_THEME = `flex items-center justify-center gap-[12px] w-full min-h-[46px] px-[12px] py-[8px] [border:0] rounded-[12px] bg-transparent text-[color:var(--fg)] [font-family:inherit] text-[14px] leading-[inherit] font-semibold cursor-pointer touch-manipulation [@media(max-height:720px)]:min-h-[42px] [@media(max-height:720px)]:py-[4px] [@media(max-height:620px)]:w-auto [@media(max-height:620px)]:px-[4px] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2`;
const M_TRACK = `relative flex-none w-[66px] h-[34px] rounded-[999px] bg-[var(--fill-2)] [box-shadow:inset_0_0_0_1px_var(--line)] transition-[background] duration-200`;
const M_TRACK_ON = `bg-[linear-gradient(135deg,#D5714C,#D49B7E)]`;
const M_KNOB = `absolute top-[3px] left-[3px] w-[28px] h-[28px] rounded-[50%] bg-white [box-shadow:0_2px_6px_rgba(48,31,22,.35)] grid place-items-center text-[#8A5A00] transition-transform duration-[220ms] ease-[cubic-bezier(.16,1,.3,1)]`;
const M_KNOB_ON = `translate-x-[32px] text-[#17110E]`;
const M_TABBAR = `fixed z-30 left-[14px] right-[14px] bottom-[calc(10px_+_env(safe-area-inset-bottom,0px))] h-[68px] p-[6px] gap-[2px] flex items-center justify-around rounded-[999px] bg-white border border-[rgba(200,105,70,.08)] [box-shadow:0_18px_40px_-14px_rgba(160,72,40,.35),0_2px_6px_rgba(160,72,40,.06)] dark:bg-[rgba(42,29,22,.94)] dark:border-[rgba(255,255,255,.08)] dark:[box-shadow:0_14px_40px_-12px_rgba(0,0,0,.7)] before:content-[''] before:absolute before:z-[-1] before:left-[-14px] before:right-[-14px] before:top-[-18px] before:bottom-[calc(-10px_-_env(safe-area-inset-bottom,0px)_-_40px)] before:pointer-events-none before:bg-[linear-gradient(to_bottom,transparent,var(--bg)_22px)]`;
const M_IND = `absolute z-0 top-[6px] bottom-[6px] left-[6px] w-[calc((100%_-_12px)/var(--n))] translate-x-[calc(var(--ai)*100%)] opacity-[var(--ao)] [transition:transform_.55s_cubic-bezier(.34,1.45,.5,1),opacity_.2s] pointer-events-none motion-reduce:[transition:none]`;
const M_IND_I = `absolute inset-0 rounded-[999px] bg-[linear-gradient(135deg,#DA8160,#D2977A)] [box-shadow:0_12px_24px_-10px_rgba(224,149,121,.8),0_0_0_4px_rgba(224,149,121,.1),inset_0_1px_0_rgba(255,255,255,.4)] [animation:an-squish_.55s_cubic-bezier(.3,1.4,.5,1)] motion-reduce:[animation:none] after:content-[''] after:absolute after:left-1/2 after:bottom-[-9px] after:w-[6px] after:h-[6px] after:-ml-[3px] after:rounded-[50%] after:bg-[#D2977A] after:[box-shadow:0_0_10px_2px_rgba(210,151,122,.7)]`;
const M_TAB = `relative z-[1] flex-[1_1]! min-w-0 grid justify-items-center content-center gap-[2px] h-full [border:0] bg-transparent bg-none! [font-family:inherit] text-[color:#7C5446]! no-underline cursor-pointer [-webkit-tap-highlight-color:transparent] touch-manipulation overflow-hidden rounded-[999px] [box-shadow:none]! transition-[color] duration-[250ms] dark:text-[#D6AA9A]! [&_svg_.f]:fill-current [&_svg_.f]:stroke-none motion-reduce:transition-none motion-reduce:[&_svg]:[animation:none]`;
const M_TAB_ON = `text-white! dark:text-white! after:content-[''] after:absolute after:inset-0 after:bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,.35)_50%,transparent_65%)] after:translate-x-[-120%] after:hidden [&_svg]:[animation:an-tab-pop_.5s_cubic-bezier(.3,1.7,.5,1)_.08s_both] [&_svg]:[filter:drop-shadow(0_2px_4px_rgba(76,49,34,.25))]`;
const M_TAB_OFF = `active:scale-[.92]`;
const M_TAB_SM = `text-[11px] font-bold tracking-[.01em] text-[color:inherit]`;
const M_TAB_PILL = `relative grid place-items-center`;
const M_FABS = `fixed right-[calc(16px_+_env(safe-area-inset-right,0px))] bottom-[88px] z-[12] flex flex-col items-center gap-[10px] transition-opacity duration-[180ms] ease-[ease] [.etx-orig[data-dock]_&]:bottom-[calc(var(--dock-h)_+_12px)] [[data-support-open]_&]:opacity-0 [[data-support-open]_&]:pointer-events-none [[data-support-open]_&]:invisible [[data-tour-active]_&]:opacity-0 [[data-tour-active]_&]:pointer-events-none [[data-tour-active]_&]:invisible motion-reduce:transition-none`;
const M_LBFAB = `relative w-[44px] h-[44px] p-0 [border:0] rounded-[50%] grid place-items-center cursor-pointer text-[#D87B5A]! bg-transparent bg-[radial-gradient(circle_at_50%_30%,#FFFFFF,#F5EEE8)] [box-shadow:inset_0_0_0_1.5px_rgba(212,155,126,.45),0_10px_22px_-10px_rgba(216,123,90,.55)] [-webkit-tap-highlight-color:transparent] touch-manipulation active:scale-[.94] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 [[data-support-open]_&]:opacity-0 [[data-support-open]_&]:pointer-events-none [[data-tour-active]_&]:opacity-0 [[data-tour-active]_&]:pointer-events-none`;
const M_PAIR = `flex flex-col items-center gap-[6px] p-[4px] rounded-[30px] bg-surface [box-shadow:0_16px_32px_-16px_rgba(23,17,14,.45),inset_0_0_0_1px_var(--line)] dark:[box-shadow:0_16px_32px_-14px_rgba(0,0,0,.85),inset_0_0_0_1px_var(--line)]`;
const M_DLFAB = `relative flex-none w-[52px] h-[52px] p-0 [border:0] rounded-[50%] grid place-items-center cursor-pointer text-white! touch-manipulation [-webkit-tap-highlight-color:transparent] bg-transparent bg-[radial-gradient(circle_at_50%_35%,#FAF6F3,#F5EEE8)] [box-shadow:inset_0_0_0_1.5px_rgba(212,155,126,.38)] transition-transform duration-[180ms] ease-[ease] hover:translate-y-[-2px] hover:scale-105 active:scale-[.94] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-[3px] dark:bg-[radial-gradient(circle_at_50%_35%,#7A432F,#452D1F)] dark:[box-shadow:inset_0_0_0_1.5px_rgba(212,155,126,.6)] motion-reduce:transition-none motion-reduce:hover:[transform:none]`;
const M_CHATFAB = `relative flex-none w-[52px] h-[52px] p-0 [border:0] rounded-[50%] grid place-items-center cursor-pointer text-[#17110E]! touch-manipulation [-webkit-tap-highlight-color:transparent] bg-transparent bg-[radial-gradient(circle_at_50%_35%,#FAF6F2,#F1E5DB)] [box-shadow:inset_0_0_0_1.5px_rgba(213,113,76,.45)] transition-[transform,box-shadow] duration-[180ms] ease-[ease] hover:translate-y-[-2px] hover:scale-[1.04] active:scale-[.94] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-[3px] dark:bg-[radial-gradient(circle_at_50%_35%,#533625,#342217)] dark:[box-shadow:inset_0_0_0_1.5px_rgba(213,113,76,.55)] motion-reduce:transition-none motion-reduce:hover:[transform:none]`;
const M_DOCKART = `block flex-none object-contain pointer-events-none select-none [-webkit-user-drag:none] [filter:drop-shadow(0_2px_3px_rgba(23,17,14,.22))] dark:[filter:drop-shadow(0_2px_4px_rgba(0,0,0,.55))]`;
const M_MAIN = `pb-[calc(76px_+_env(safe-area-inset-bottom,0px))] [&_.d-top]:hidden! [&_.dash:not(.me):not(.me-sub):not(.tu-page)]:pt-[14px]! min-[621px]:[&_.dash.me]:pt-[14px]! min-[621px]:[&_.dash.me-sub]:pt-[14px]!`;

export default function AppShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [balance, setBalance] = useState(Number(user.balance || 0));
  const balanceRef = useRef(Number(user.balance || 0));
  const celebrateSeenRef = useRef(0);
  const addCoinTimerRef = useRef(null);
  const [hide, setHide] = useState(false);
  const [theme, setTheme] = useState('light');
  const [unread, setUnread] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [navOpen, setNavOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [top10Open, setTop10Open] = useState(false);
  const [top10Tab, setTop10Tab] = useState('team');
  const [top10, setTop10] = useState(null);
  const [top10Loading, setTop10Loading] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsgs, setChatMsgs] = useState([
    { id: 'hello', from: 'them', text: 'Hi! 👋 I’m the EmotradeX assistant. Ask me about top-ups, robots, withdrawals or your team — or open full support to chat with a human.' },
  ]);
  const [chatText, setChatText] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [chatTyping, setChatTyping] = useState(false);
  const toastId = useRef(0);
  const chatId = useRef(0);
  const chatLogRef = useRef(null);
  const chatTimer = useRef(null);
  const chatInputRef = useRef(null);
  const timersRef = useRef(new Set());
  const L = LABELS;

  function trackTimeout(fn, ms) {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }

  function applyBalance(next, animate = true) {
    const n = Number(next);
    if (!Number.isFinite(n)) return;
    const prev = balanceRef.current;
    balanceRef.current = n;
    setBalance(n);
    if (animate && n > prev + 0.004) {
      if (addCoinTimerRef.current) clearTimeout(addCoinTimerRef.current);
      addCoinTimerRef.current = setTimeout(() => {
        if (Date.now() - celebrateSeenRef.current > 350) celebrate({ coins: true, count: 90 });
      }, 150);
    }
  }

  useEffect(() => () => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current.clear();
    if (addCoinTimerRef.current) clearTimeout(addCoinTimerRef.current);
  }, []);

  useEffect(() => {
    try {
      const th = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      setTheme(th);
    } catch {}
    return () => { if (chatTimer.current) clearTimeout(chatTimer.current); };
  }, []);

  useEffect(() => {
    let alive = true;
    api('/api/auth/session').then((d) => {
      if (alive && d?.user) applyBalance(d.user.balance);
    }).catch(() => {});
    api('/api/notifications').then((d) => {
      if (alive) setUnread(Number(d?.unread || 0));
    }).catch(() => {});
    setNavOpen(false);
    setChatOpen(false);
    return () => { alive = false; };
  }, [pathname]);

  useEffect(() => {
    let alive = true;
    const notifControllers = new Set();
    const onBalance = (e) => { if (e?.detail?.balance != null) applyBalance(e.detail.balance, e.detail.animate !== false); };
    const onCelebrate = () => { celebrateSeenRef.current = Date.now(); };
    const onNotif = () => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      if (controller) notifControllers.add(controller);
      api('/api/notifications', controller ? { signal: controller.signal } : undefined)
        .then((d) => { if (alive) setUnread(Number(d?.unread || 0)); })
        .catch(() => {})
        .finally(() => { if (controller) notifControllers.delete(controller); });
    };
    const onTheme = (e) => { if (e?.detail?.theme) setTheme(e.detail.theme === 'dark' ? 'dark' : 'light'); };
    const onToast = (e) => {
      const id = ++toastId.current;
      const detail = e.detail || {};
      setToasts((list) => [...list.slice(-3), { id, message: detail.message || '', type: detail.type || 'ok' }]);
      trackTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3800);
    };
    window.addEventListener('etx:balance', onBalance);
    window.addEventListener('etx:celebrate', onCelebrate);
    window.addEventListener('etx:notifications', onNotif);
    window.addEventListener('etx:theme', onTheme);
    window.addEventListener('etx-toast', onToast);
    return () => {
      alive = false;
      for (const controller of notifControllers) { try { controller.abort(); } catch {} }
      notifControllers.clear();
      window.removeEventListener('etx:balance', onBalance);
      window.removeEventListener('etx:celebrate', onCelebrate);
      window.removeEventListener('etx:notifications', onNotif);
      window.removeEventListener('etx:theme', onTheme);
      window.removeEventListener('etx-toast', onToast);
    };
  }, []);

  useEffect(() => {
    if (!chatOpen) return;
    const el = chatLogRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatOpen, chatMsgs.length, chatTyping]);

  useEffect(() => {
    if (!chatOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setChatOpen(false); };
    document.addEventListener('keydown', onKey);
    const t = setTimeout(() => chatInputRef.current?.focus(), 250);
    return () => { document.removeEventListener('keydown', onKey); clearTimeout(t); };
  }, [chatOpen]);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      document.documentElement.dataset.theme = next;
      localStorage.setItem('bota-theme', next);
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', next === 'dark' ? '#0A0F12' : '#FFFFFF'));
    } catch {}
  }

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try { await api('/api/auth/logout', { method: 'POST' }); } catch {}
    router.replace('/login');
    router.refresh();
  }

  async function openTop10() {
    setTop10Open(true);
    if (top10) return;
    setTop10Loading(true);
    try {
      const d = await api('/api/leaderboard');
      setTop10(d);
    } catch (err) {
      toast(err.message || 'Could not load the leaderboard.', 'error');
    } finally {
      setTop10Loading(false);
    }
  }

  function openChat() {
    setChatOpen((v) => !v);
  }

  function pushChatMsg(msg) {
    setChatMsgs((list) => [...list, { id: `m${++chatId.current}`, ...msg }]);
  }

  async function sendChat(textOverride) {
    const body = String(textOverride ?? chatText).trim();
    if (!body || chatSending) return;
    pushChatMsg({ from: 'me', text: body });
    setChatText('');
    setChatSending(true);
    setChatTyping(true);
    if (chatTimer.current) clearTimeout(chatTimer.current);
    try {
      const res = await api('/api/support', { method: 'POST', body: { message: body } });
      const list = res.messages || [];
      let reply = null;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i].sender === 'support') { reply = list[i]; break; }
      }
      chatTimer.current = setTimeout(() => {
        setChatTyping(false);
        setChatSending(false);
        pushChatMsg({
          from: 'them',
          text: reply ? CLEAN_AUTO(reply.body) : 'Thanks! Your message was sent — a teammate will reply here shortly.',
        });
      }, 850);
    } catch (err) {
      setChatTyping(false);
      setChatSending(false);
      pushChatMsg({ from: 'them', text: err.message || 'Could not send that message. Please try again.' });
    }
  }

  const isActive = (item) => item.exact ? pathname === item.href : (pathname === item.href || pathname.startsWith(item.href + '/'));
  const title = (TITLES.find(([p]) => (p.endsWith('/') ? pathname.startsWith(p) : pathname === p || (p !== '/app' && pathname.startsWith(p + '/')))) || [null, 'Home'])[1];
  const tier = user.role === 'admin' ? 'Admin' : user.role === 'csr' ? 'Support' : 'Member';
  const avatarKind = user.avatar_key || 'nova';
  const top10Rows = top10Tab === 'team' ? (top10?.team || []) : (top10?.earners || []);

  const chatPanel = (
    <>
      {chatOpen ? (
        <div className="fixed right-6 bottom-6 w-[min(370px,calc(100vw-24px))] h-[min(540px,calc(100dvh-100px))] z-[160] flex flex-col rounded-[24px] bg-[var(--surface,#fff)] border border-line [box-shadow:0_34px_90px_-28px_rgba(23,15,11,.55)] overflow-hidden [animation:ap-chat-in_.34s_cubic-bezier(.16,1.12,.3,1)_both] min-[1081px]:right-[88px] min-[1081px]:bottom-[26px]" role="dialog" aria-modal="false" aria-label="EmotradeX live chat">
          <div className="flex items-center gap-[10px] p-[14px_14px_13px] text-white [background:linear-gradient(120deg,#4F3424_0%,#B85C3B_55%,#CF8F6F_100%)]">
            <img src="/brand/dock/chat-support-144.webp" alt="" className="w-9 h-9 rounded-[12px] bg-white p-[3px] object-contain" />
            <div>
              <b className="block text-[13px] font-[750]">EmotradeX Support</b>
              <small className="block text-[10.5px] opacity-[.78] mt-px">Online · usually replies in minutes</small>
            </div>
            <button type="button" className="ml-auto border-0 w-[30px] h-[30px] rounded-full grid place-items-center bg-[rgba(255,255,255,.14)] text-white cursor-pointer [transition:background_.15s_ease,transform_.15s_ease] hover:bg-[rgba(255,255,255,.26)] hover:[transform:rotate(90deg)]" onClick={() => setChatOpen(false)} aria-label="Close chat"><Icon name="close" size={16} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-[16px_14px] flex flex-col gap-[10px] bg-[color-mix(in_srgb,var(--ap-violet)_3%,var(--surface,#fff))]" ref={chatLogRef}>
            {chatMsgs.map((m) => (
              <div key={m.id} className={`flex gap-[7px] items-end max-w-[86%] [animation:ap-pop-in_.28s_cubic-bezier(.16,1,.3,1)_both]${m.from === 'me' ? ' self-end flex-row-reverse' : ''}`}>
                {m.from !== 'me' ? <span className={CHAT_AV}><Icon name="support" size={14} /></span> : null}
                <div className={m.from === 'me' ? 'p-[9px_12px] rounded-[16px_16px_5px_16px] bg-[var(--ap-grad)] text-white border border-transparent text-[12.5px] leading-[1.48] whitespace-pre-wrap [word-break:break-word]' : 'p-[9px_12px] rounded-[16px_16px_16px_5px] bg-[color-mix(in_srgb,var(--ap-ink)_5%,var(--surface,#fff))] border border-[color-mix(in_srgb,var(--ap-ink)_7%,transparent)] text-[12.5px] leading-[1.48] whitespace-pre-wrap [word-break:break-word]'}>{m.text}</div>
              </div>
            ))}
            {chatTyping ? (
              <div className="flex gap-[7px] items-end max-w-[86%] [animation:ap-pop-in_.28s_cubic-bezier(.16,1,.3,1)_both]">
                <span className={CHAT_AV}><Icon name="support" size={14} /></span>
                <span className="inline-flex gap-1 p-[11px_14px] rounded-[16px_16px_16px_5px] bg-[color-mix(in_srgb,var(--ap-ink)_5%,var(--surface,#fff))]" aria-label="Support is typing">
                  <i className="w-[5px] h-[5px] rounded-full bg-muted [animation:ap-typing_1.1s_ease-in-out_infinite]" />
                  <i className="w-[5px] h-[5px] rounded-full bg-muted [animation:ap-typing_1.1s_ease-in-out_infinite] [animation-delay:.15s]" />
                  <i className="w-[5px] h-[5px] rounded-full bg-muted [animation:ap-typing_1.1s_ease-in-out_infinite] [animation-delay:.3s]" />
                </span>
              </div>
            ) : null}
          </div>
          <div className="flex gap-[6px] p-[8px_12px_0] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CHAT_QUICK.map((q) => (
              <button key={q} type="button" className={CHAT_QUICK_BTN} onClick={() => sendChat(q)} disabled={chatSending}>{q}</button>
            ))}
          </div>
          <form className="flex gap-2 p-[10px_12px_12px] items-end" onSubmit={(e) => { e.preventDefault(); sendChat(); }}>
            <textarea
              rows={1} value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Type a message…" aria-label="Chat message" maxLength={2000}
              className="flex-1 resize-none min-h-10 max-h-[90px] rounded-[16px] border border-line bg-[var(--surface,#fff)] text-[var(--ap-ink)] text-[12.5px] p-[10px_12px] outline-none focus:border-[var(--ap-violet)] focus:[box-shadow:0_0_0_3px_var(--ap-violet-soft)]"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } }}
            />
            <button type="submit" className="w-10 h-10 rounded-full border-0 grid place-items-center bg-[var(--ap-grad)] text-white cursor-pointer flex-none disabled:opacity-[.45] disabled:cursor-not-allowed" disabled={chatSending || !chatText.trim()} aria-label="Send chat message">
              {chatSending ? <Spinner label="" small /> : <Icon name="send" size={16} />}
            </button>
          </form>
          <div style={{ padding: '0 12px 10px', textAlign: 'center' }}>
            <Link href="/app/support" onClick={() => setChatOpen(false)} style={{ fontSize: 11, fontWeight: 700, color: 'var(--ap-violet)' }}>Open full support chat →</Link>
          </div>
        </div>
      ) : null}
    </>
  );

  const top10Modal = (
    <>
      <Modal open={top10Open} onClose={() => setTop10Open(false)} title="Top 10" sub="Meet the most active members of the EmotradeX community" size="sm">
        <div className="flex gap-[6px] p-1 rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] mb-[14px]" role="tablist" aria-label="Leaderboard type">
          <button type="button" role="tab" aria-selected={top10Tab === 'team'} className={`${TOP10_TAB} ${top10Tab === 'team' ? TOP10_TAB_ON : TOP10_TAB_OFF}`} onClick={() => setTop10Tab('team')}>Top referrers</button>
          <button type="button" role="tab" aria-selected={top10Tab === 'earners'} className={`${TOP10_TAB} ${top10Tab === 'earners' ? TOP10_TAB_ON : TOP10_TAB_OFF}`} onClick={() => setTop10Tab('earners')}>Top earners</button>
        </div>
        {top10Loading && !top10 ? (
          <div style={{ padding: '18px 0' }}><Spinner label="Loading leaderboard…" /></div>
        ) : top10Rows.length ? (
          <div>
            {top10Rows.slice(0, 10).map((r) => (
              <div key={`${r.rank}-${r.username}`} className={TOP10_ROW}>
                <span className="rank w-7 h-7 rounded-[9px] grid place-items-center text-[11px] font-extrabold bg-[color-mix(in_srgb,var(--ap-ink)_6%,transparent)] text-muted flex-none">{r.rank}</span>
                <span className={AVATAR} style={{ width: 34, height: 34 }}><img src={`/robots/${r.avatar_key || 'nova'}.svg`} alt="" /></span>
                <span style={{ minWidth: 0 }}>
                  <b className="block text-[12.5px] font-bold">{nicePhone(r.username)}</b>
                  <small className="block text-[10.5px] text-muted">{top10Tab === 'team' ? `${r.invites} invite${r.invites === 1 ? '' : 's'}` : 'Robot earnings'}</small>
                </span>
                <span className="ml-auto text-[12.5px] font-[750] text-[var(--ap-violet)] whitespace-nowrap">{top10Tab === 'team' ? `${r.invites}×` : peso(r.earned || 0, { decimals: 0 })}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[13.5px] leading-[1.55] text-muted max-w-[640px]" style={{ textAlign: 'center', padding: '14px 0' }}>Leaderboard is warming up — invite friends and hire robots to climb the ranks!</p>
        )}
        <p className="text-[11px] leading-[1.5] text-muted" style={{ marginTop: 10, textAlign: 'center' }}>Updated live from member activity.</p>
      </Modal>
    </>
  );

  const toastHost = (
    <>
      <div className="fixed right-[22px] bottom-[22px] z-[400] flex flex-col gap-2 items-end pointer-events-none max-[960px]:left-3 max-[960px]:right-3 max-[960px]:bottom-[92px] max-[960px]:items-center" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="relative overflow-hidden flex items-center gap-[9px] max-w-[min(380px,calc(100vw-32px))] px-[14px] pt-[11px] pb-[13px] rounded-[15px] bg-[color-mix(in_srgb,var(--surface,#fff)_94%,transparent)] border border-line [box-shadow:var(--ap-shadow-lg)] text-[12.5px] font-semibold text-ink backdrop-blur-[14px] [animation:ap-toast-in_.28s_cubic-bezier(.16,1,.3,1)_both] pointer-events-auto max-[960px]:max-w-full max-[960px]:w-full" role="status">
            <span className={`w-6 h-6 rounded-lg grid place-items-center flex-none ${t.type === 'error' ? 'text-[var(--ap-red)] bg-[var(--ap-red-soft)]' : 'text-[var(--ap-green)] bg-[var(--ap-green-soft)]'}`}><Icon name={t.type === 'error' ? 'warning' : 'check'} size={16} /></span>
            <span>{t.message}</span>
            <span className={`absolute left-0 right-0 bottom-0 h-[2.5px] origin-left opacity-[.8] [animation:ap-toast-prog_3.8s_linear_forwards] ${t.type === 'error' ? 'bg-[var(--ap-red)]' : 'bg-[linear-gradient(90deg,#D5714C,#D49B7E)]'}`} aria-hidden="true" />
          </div>
        ))}
      </div>
    </>
  );

  const isMobile = useIsMobile();

  if (isMobile) {
    if (pathname === '/app/support') {
      return (
        <div className="etx-orig" data-theme={theme} style={{ '--font-display': '"Geist", "Geist Fallback"', '--font-mono': '"Geist Mono", "Geist Mono Fallback"' }}>
          <div>{children}</div>
          {toastHost}
          <ConfettiHost />
        </div>
      );
    }
    const homeTab = pathname === '/app';
    const botsTab = pathname.startsWith('/app/bots') || pathname.startsWith('/app/positions');
    const teamTab = pathname.startsWith('/app/referral');
    const meTab = !homeTab && !botsTab && !teamTab;
    const ai = homeTab ? 0 : botsTab ? 1 : teamTab ? 2 : 3;
    const ao = pathname.startsWith('/app/download') ? 0 : 1;
    const activeInList = (href, exact) => (exact ? pathname === href : pathname === href || pathname.startsWith(href + '/'));
    const drawerLinks = [
      ['Portfolio', [
        { href: '/app', label: 'Dashboard', icon: 'dashboard.png', exact: true },
        { href: '/app/bots', label: 'Robot shop', icon: 'referral.png', tours: ['nav-referral'] },
        { href: '/app/positions', label: 'My robots', icon: 'positions.png', tours: ['nav-positions'] },
        { href: '/app/activity', label: 'Activity', icon: 'activity.png', tours: ['nav-activity'] },
      ]],
      ['Earn', [
        { href: '/app/referral', label: 'Referral', icon: 'referral.png', tours: ['nav-referral'] },
        { href: '/app/account', label: 'Account', icon: 'account.png', tours: ['nav-account'] },
      ]],
    ];
    const meMeta = ROBOT_META[avatarKind] || ROBOT_META.nova;
    const drawerAvatar = (
      <span className={M_AVT} role="img" aria-label={`${meMeta.name} · Night`} style={{ width: 38, height: 38, '--av-a': meMeta.a, '--av-b': meMeta.b }}>
        <span className={M_AVT_IN}>
          <Robot kind={avatarKind} size={48} glow={meMeta.glow} />
        </span>
      </span>
    );
    const topAvatar = (
      <span className={M_AVT} role="img" aria-label={`${meMeta.name} · Night`} style={{ width: 32, height: 32, '--av-a': meMeta.a, '--av-b': meMeta.b }}>
        <span className={M_AVT_IN}>
          <Robot kind={avatarKind} size={40} glow={meMeta.glow} />
        </span>
      </span>
    );
    return (
      <div className="etx-orig" data-theme={theme} style={{ '--font-display': '"Geist", "Geist Fallback"', '--font-mono': '"Geist Mono", "Geist Mono Fallback"' }}>
        <div>
          <nav className={M_NAV} aria-label="Main">
            <div className={M_TOP}>
              <button type="button" className="hidden" aria-label="Open menu" aria-expanded={navOpen} aria-controls="mobile-nav-panel" onClick={() => setNavOpen(true)}>
                <i /><i /><i />
              </button>
              <Link className={M_BRAND_TOP} aria-label="EmotradeX" href="/app">
                <img className={M_BOTMARK_TOP} src="/brand/emotradex-mark-256.webp?v=3" width="36" height="36" alt="" aria-hidden="true" draggable="false" />
                <span className={M_WORD_TOP} style={{ height: 19, width: 107 }} aria-hidden="true">
                  <img className={M_WORD_L} src="/brand/emotradex-word.webp?v=3" width="107" height="19" alt="" draggable="false" />
                  <img className={M_WORD_D} src="/brand/emotradex-word-dark.webp?v=3" width="107" height="19" alt="" draggable="false" />
                </span>
              </Link>
              <div className={M_TOP_R}>
                <button type="button" className={M_WALLET} aria-label={`Wallet balance ${peso(balance)}. Open wallet`} onClick={() => router.push('/app/topup')}>
                  <span className={M_WALLET_I} aria-hidden="true">
                    <svg className="etx-wallet-coin" viewBox="0 0 32 32" focusable="false" aria-hidden="true">
                      <circle cx="16" cy="16" r="13" fill="none" stroke="#B87400" strokeOpacity=".35" strokeWidth="1.2" strokeDasharray="1.5 2.4" />
                      <circle cx="16" cy="16" r="9.5" fill="none" stroke="#FFF8D6" strokeOpacity=".55" strokeWidth="1" />
                      <text x="16" y="21.4" textAnchor="middle" fontSize="14.5" fontWeight="900" fill="#7A4800" fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif">₱</text>
                      <path className="etx-wallet-coin-shine" d="M6.8 12.5A10.2 10.2 0 0 1 15 5.7" fill="none" stroke="#FFF9DE" strokeWidth="2.2" strokeLinecap="round" />
                      <circle className="etx-wallet-coin-spark" cx="25" cy="8" r="1.9" fill="#FFF9DE" />
                    </svg>
                  </span>
                  <b className={M_WALLET_B}>{peso(balance)}</b>
                </button>
                <button type="button" className={M_NB} aria-label="Notifications" onClick={() => router.push('/app/notifications')}>
                  <span className="msvg" {...raw(MSVG.home[0])} />
                </button>
                <Link className={M_ME} aria-label="Your account" href="/app/account">{topAvatar}</Link>
                <button type="button" className="hidden" onClick={signOut}>Sign out</button>
              </div>
            </div>
            <div className={cn(M_SCRIM, navOpen && M_SCRIM_ON)} aria-hidden="true" onClick={() => setNavOpen(false)} />
            <div className={M_VPROBE} aria-hidden="true" />
            <div id="mobile-nav-panel" className={cn(M_PANEL, navOpen ? M_PANEL_OPEN : M_PANEL_CLOSED)}>
              <div className={M_BRANDROW}>
                <span className={M_BRANDFULL}>
                  <Link className={M_BRAND} aria-label="EmotradeX" href="/app">
                    <img className={M_BOTMARK} src="/brand/emotradex-mark-256.webp?v=3" width="36" height="36" alt="" aria-hidden="true" draggable="false" />
                    <span className={M_WORD} style={{ height: 19, width: 107 }} aria-hidden="true">
                      <img className={M_WORD_L} src="/brand/emotradex-word.webp?v=3" width="107" height="19" alt="" draggable="false" />
                      <img className={M_WORD_D} src="/brand/emotradex-word-dark.webp?v=3" width="107" height="19" alt="" draggable="false" />
                    </span>
                  </Link>
                </span>
                <Link className="hidden" aria-label="EmotradeX" href="/app">
                  <img className="block object-contain select-none" src="/brand/emotradex-mark-256.webp?v=3" width="34" height="34" alt="" aria-hidden="true" draggable="false" />
                </Link>
                <button type="button" className={M_CLOSE} aria-label="Close menu" onClick={() => setNavOpen(false)}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              <div className={M_USER} data-tour="profile">
                <Link className={M_USER_ME} aria-label="Your account" href="/app/account" onClick={() => setNavOpen(false)}>
                  <span className={M_USER_AV}>{drawerAvatar}</span>
                  <span className={M_USER_T}>
                    <b className="text-[14px] font-[650] tracking-[-.01em] whitespace-nowrap overflow-hidden text-ellipsis">{user.username}</b>
                    <small className={M_USER_T_SMALL}>View account
                      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                    </small>
                  </span>
                </Link>
                <button type="button" className={M_OUT} aria-label="Log out" title="Log out" onClick={signOut} disabled={signingOut}>
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4H6a2 2 0 00-2 2v12a2 2 0 002 2h3M15 8l4 4-4 4M19 12H9" /></svg>
                </button>
              </div>
              <div className="hidden">
                <button type="button" className="hidden" aria-label={`Wallet balance ${peso(balance)}. Open wallet`} onClick={() => { setNavOpen(false); router.push('/app/topup'); }}>
                  <i aria-hidden="true">₱</i>
                  <span className="min-w-0 overflow-hidden text-ellipsis"><small>Wallet</small><b>{peso(balance)}</b></span>
                </button>
                <div className="hidden">
                  <Link className="hidden" href="/app/topup" onClick={() => setNavOpen(false)}>Top up</Link>
                  <Link className="hidden" href="/app/withdraw" onClick={() => setNavOpen(false)}>Withdraw</Link>
                </div>
              </div>
              <div className={M_LIST} data-tour="nav">
                <span className={M_PILL} aria-hidden="true" style={{ opacity: 1, transform: 'translateY(20px)', height: 46 }} />
                {drawerLinks.map(([sec, items]) => (
                  <div className={M_GROUP} key={sec}>
                    <span className={M_SEC} aria-hidden="true">{sec}</span>
                    <ul className={M_UL}>
                      {items.map((it) => {
                        const on = activeInList(it.href, it.exact);
                        return (
                          <li className="block" key={it.label}>
                            <Link className={cn(M_LINK, on && M_LINK_ON)} aria-current={on ? 'page' : undefined} href={it.href} onClick={() => setNavOpen(false)} data-tour={it.tours ? it.tours[0] : undefined}>
                              <img className={cn(M_IC, on ? M_IC_ON : M_IC_HOVER)} src={`/brand/nav/${it.icon}`} alt="" width="24" height="24" />
                              <span className={M_LBL}>{it.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
                <div className={M_GROUP}>
                  <span className={M_SEC} aria-hidden="true">Help</span>
                  <ul className={M_UL}>
                    <li className="block">
                      <button type="button" className={M_SUPPORT} data-tour="support" onClick={() => { setNavOpen(false); router.push('/app/support'); }}>
                        <span className={M_SUP_IC} aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8A2.5 2.5 0 0 1 17.5 16H11l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" /><path d="M8.5 8.5h7M8.5 11.5h4" /></svg>
                        </span>
                        <span className={M_LBL}>Support</span>
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
              <Link className={M_DL} data-tour="download" href="/app/download" onClick={() => setNavOpen(false)}>
                <span className={M_DL_IC} aria-hidden="true">
                  <img width="30" height="30" alt="" draggable="false" src="/brand/emotradex-mark-256.webp?v=3" />
                </span>
                <span className={cn(M_DL_TX, M_LBL)}><b className={M_DL_TX_B}>Get the app</b><small className={M_DL_TX_SM}>Android &amp; iPhone</small></span>
                <span className={M_DL_AR} aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v12M7 12l5 5 5-5" /></svg>
                </span>
              </Link>
              <div className={M_TOOLS} data-tour="tools">
                <div className="hidden" />
                <button type="button" className={M_THEME} aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'} role="switch" aria-checked={theme === 'dark'} onClick={toggleTheme}>
                  <i className={cn(M_TRACK, theme === 'dark' && M_TRACK_ON)} aria-hidden="true">
                    <b className={cn(M_KNOB, theme === 'dark' && M_KNOB_ON)}>
                      {theme === 'dark'
                        ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M20 14.4A8.2 8.2 0 0 1 9.6 4a8.2 8.2 0 1 0 10.4 10.4z" /></svg>
                        : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" /></svg>}
                    </b>
                  </i>
                </button>
              </div>
            </div>
            <div className={M_TABBAR} role="navigation" aria-label="Tabs" style={{ '--ai': ai, '--ao': ao, '--n': 4 }}>
              <span className={M_IND} aria-hidden="true"><i className={M_IND_I} /></span>
              <Link className={cn(M_TAB, homeTab ? M_TAB_ON : M_TAB_OFF)} aria-current={homeTab ? 'page' : undefined} aria-label="Home" href="/app">
                <span className={M_TAB_PILL}><span className="msvg" {...raw(SHELL_ART.tabHome)} /></span><small className={M_TAB_SM}>Home</small>
              </Link>
              <Link className={cn(M_TAB, botsTab ? M_TAB_ON : M_TAB_OFF)} aria-current={botsTab ? 'page' : undefined} aria-label="Bots" href="/app/bots">
                <span className={M_TAB_PILL}><span className="msvg" {...raw(SHELL_ART.tabBots)} /></span><small className={M_TAB_SM}>Bots</small>
              </Link>
              <Link className={cn(M_TAB, teamTab ? M_TAB_ON : M_TAB_OFF)} aria-current={teamTab ? 'page' : undefined} aria-label="Team" href="/app/referral">
                <span className={M_TAB_PILL}><span className="msvg" {...raw(SHELL_ART.tabTeam)} /></span><small className={M_TAB_SM}>Team</small>
              </Link>
              <Link className={cn(M_TAB, meTab && ao !== 0 ? M_TAB_ON : M_TAB_OFF)} aria-current={meTab && ao !== 0 ? 'page' : undefined} aria-label="Me" href="/app/account">
                <span className={M_TAB_PILL}><span className="msvg" {...raw(SHELL_ART.tabMe)} /></span><small className={M_TAB_SM}>Me</small>
              </Link>
            </div>
            <div className={cn(
              M_FABS,
              pathname.startsWith('/app/bots/') && 'bottom-[calc(var(--bd-bar,76px)_+_24px_+_env(safe-area-inset-bottom,0px))]!',
              (pathname.startsWith('/app/topup') || pathname.startsWith('/app/withdraw')) && 'bottom-[calc(16px_+_env(safe-area-inset-bottom,0px))]',
            )}>
              <button type="button" className={M_LBFAB} aria-label="Top 10 inviters leaderboard" aria-haspopup="dialog" title="Top 10 inviters leaderboard" onClick={openTop10}>
                <Icon name="trophy" size={24} />
              </button>
              <div className={M_PAIR} role="group" aria-label="Help and app">
                <button type="button" className={M_DLFAB} aria-label="Get the app" title="Get the app" onClick={() => router.push('/app/download')}>
                  <img className={M_DOCKART} sizes="46px" width="46" height="46" alt="" aria-hidden="true" draggable="false" srcSet="/brand/dock/get-app-96.webp 96w, /brand/dock/get-app-144.webp 144w, /brand/dock/get-app-192.webp 192w" src="/brand/dock/get-app-96.webp" />
                </button>
                <button type="button" className={M_CHATFAB} aria-label="Live chat with support" title="Live chat with support" onClick={openChat}>
                  <img className={M_DOCKART} src="/brand/dock/chat-support-96.webp" srcSet="/brand/dock/chat-support-96.webp 96w, /brand/dock/chat-support-144.webp 144w, /brand/dock/chat-support-192.webp 192w" sizes="46px" width="46" height="46" alt="" aria-hidden="true" draggable="false" />
                </button>
              </div>
            </div>
          </nav>
          <div className={M_MAIN}>{children}</div>
        </div>
        {chatPanel}
        {top10Modal}
        {toastHost}
        <ConfettiHost />
      </div>
    );
  }

  return (
    <div className="etx-orig grid grid-cols-[var(--ap-side-w)_minmax(0,1fr)] min-h-[100dvh] [font-family:var(--font-display),Geist,Geist_Fallback,system-ui,-apple-system,Segoe_UI,sans-serif] text-[color:var(--ap-ink)] antialiased selection:bg-[rgba(216,123,90,.22)] [@media(max-width:1023.98px)]:hidden!" data-theme={theme}>
      <aside className="sticky top-0 h-[100dvh] flex flex-col gap-[14px] px-3 pt-[18px] pb-[14px] bg-[color-mix(in_srgb,var(--surface,#fff)_96%,transparent)] border-r border-line z-50 overflow-y-auto [scrollbar-width:thin]">
        <div className="flex-none flex items-center justify-between p-[2px_8px_4px]">
          <Link href="/app" className="inline-flex items-center" aria-label="EmotradeX home"><Brand /></Link>
          <button type="button" className={`${ICON_BTN} hidden!`} aria-label="Close menu" onClick={() => setNavOpen(false)}><Icon name="close" size={18} /></button>
        </div>

        <div className={`relative flex-none overflow-hidden rounded-[20px] p-[16px_16px_14px] text-[#FAF6F2] [background:radial-gradient(120%_140%_at_100%_0%,rgba(212,155,126,.62),transparent_52%),radial-gradient(100%_120%_at_0%_100%,rgba(213,113,76,.34),transparent_55%),linear-gradient(150deg,#332117,#221610_60%,#291B12)] [box-shadow:0_18px_34px_-22px_rgba(44,29,20,.7),inset_0_1px_0_rgba(255,255,255,.12)] after:content-[''] after:absolute after:inset-0 after:[background-image:radial-gradient(rgba(255,255,255,.12)_1px,transparent_1px)] after:[background-size:14px_14px] after:opacity-[.35] after:pointer-events-none`}>
          <div className="relative z-[1] flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-[6px] text-[11.5px] font-semibold tracking-[.04em] uppercase text-[rgba(247,240,233,.72)]"><Icon name="wallet" size={14} /> Wallet balance</span>
            <button type="button" className="w-7 h-7 rounded-[9px] border border-[rgba(255,255,255,.14)] bg-[rgba(255,255,255,.08)] text-[#F9F3EE] grid place-items-center cursor-pointer [transition:.15s] hover:bg-[rgba(255,255,255,.16)]" onClick={() => setHide((v) => !v)} aria-label={hide ? L.show : L.hide} title={hide ? L.show : L.hide}>
              <span key={hide ? 'off' : 'on'} className={TOGGLE_ICO}><Icon name={hide ? 'eyeOff' : 'eye'} size={16} /></span>
            </button>
          </div>
          {hide ? (
            <div className={WALLET_AMT}>₱ ••••••</div>
          ) : (
            <AnimatedNumber className={WALLET_AMT} value={balance} format={(n) => peso(n)} duration={640} />
          )}
          <div className="relative z-[1] grid grid-cols-2 gap-2">
            <Link href="/app/topup" className={WALLET_BTN}><Icon name="plus" size={14} /> Top up</Link>
            <Link href="/app/withdraw" className={WALLET_BTN}><Icon name="withdraw" size={14} /> Withdraw</Link>
          </div>
        </div>

        <nav className="flex flex-col gap-3 p-[2px_2px_6px] flex-[1_0_auto]" aria-label="Main navigation">
          {NAV.map((group, gi) => (
            <div className="flex flex-col gap-[2px]" key={group.label}>
              <span className="text-[10.5px] font-bold tracking-[.1em] uppercase text-[color:var(--dim,#AF8170)] p-[4px_12px_5px]">{gi === 0 ? L.main : gi === 1 ? L.earn : gi === 2 ? L.wallet : L.more}</span>
              {group.items.map((item) => (
                <Link key={item.href} href={item.href} className={`${NAV_LINK} ${isActive(item) ? NAV_LINK_ON : NAV_LINK_OFF}`} aria-current={isActive(item) ? 'page' : undefined}>
                  <span className={`${NAV_ICO} ${isActive(item) ? NAV_ICO_ON : NAV_ICO_OFF}`}><Icon name={item.icon} size={18} /></span>
                  <span className="flex-1 min-w-0 whitespace-nowrap overflow-hidden text-ellipsis">{item.label}</span>
                  {item.badgeKey === 'notifications' && unread > 0 ? <span className="min-w-[20px] h-5 px-[6px] rounded-full grid place-items-center text-[10.5px] font-[750] text-white bg-[linear-gradient(135deg,#E87070,#E5407A)]">{unread > 99 ? '99+' : unread}</span> : null}
                </Link>
              ))}
            </div>
          ))}
          {user.role === 'admin' || user.role === 'csr' ? (
            <div className="flex flex-col gap-[2px]">
              <span className="text-[10.5px] font-bold tracking-[.1em] uppercase text-[color:var(--dim,#AF8170)] p-[4px_12px_5px]">Staff</span>
              <Link href="/admin" className={`${NAV_LINK} ${NAV_LINK_OFF}`}><span className={`${NAV_ICO} ${NAV_ICO_OFF}`}><Icon name="admin" size={18} /></span><span className="flex-1 min-w-0 whitespace-nowrap overflow-hidden text-ellipsis">{L.admin}</span></Link>
            </div>
          ) : null}
        </nav>

        <div className="flex-none flex items-center gap-2 p-[10px_8px_4px] border-t border-line mt-auto">
          <Link href="/app/account" className="flex items-center gap-[9px] flex-1 min-w-0 p-1 rounded-xl [transition:background_.15s] hover:bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)]">
            <span className={AVATAR} style={{ width: 38, height: 38 }}><img src={`/robots/${avatarKind}.svg`} alt="" /></span>
            <span className="flex flex-col min-w-0 leading-[1.25]">
              <b className="text-[12.5px] font-bold whitespace-nowrap overflow-hidden text-ellipsis">{user.full_name || nicePhone(user.username)}</b>
              <small className="text-[10.5px] text-muted whitespace-nowrap overflow-hidden text-ellipsis">{tier} · {nicePhone(user.username)}</small>
            </span>
          </Link>
          <button type="button" className={ICON_BTN} title={L.logout} aria-label={L.logout} onClick={signOut} disabled={signingOut}>
            <Icon name="logout" size={17} />
          </button>
        </div>
      </aside>

      {navOpen ? <button type="button" className="hidden" aria-label="Close menu" onClick={() => setNavOpen(false)} /> : null}

      <div className="min-w-0 flex flex-col min-h-[100dvh]">
        <header className="sticky top-0 z-40 h-[var(--ap-top-h)] flex items-center gap-3 px-7 border-b border-line bg-[color-mix(in_srgb,var(--bg,#FAF6F2)_96%,transparent)]">
          <button type="button" className={`${ICON_BTN} hidden!`} aria-label="Open menu" onClick={() => setNavOpen(true)}><Icon name="menu" size={20} /></button>
          <Link href="/app" className="hidden!" aria-label="EmotradeX home"><Brand /></Link>
          <div className="text-[14px] font-bold tracking-[-.01em] text-ink flex-1 min-w-0 whitespace-nowrap overflow-hidden text-ellipsis">{title}</div>
          <div className="flex items-center gap-[7px]">
            <Link href="/app/notifications" className={`${ICON_BTN} [&_svg]:[animation:ap-bell-ring_5.5s_ease-in-out_infinite] [&_svg]:[transform-origin:50%_12%]`} aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
              <Icon name="bell" size={18} />
              {unread > 0 ? <span key={unread} className="absolute top-[-4px] right-[-4px] min-w-[17px] h-[17px] px-1 rounded-full bg-[linear-gradient(135deg,#E87070,#E5407A)] text-white text-[9.5px] font-[750] grid place-items-center border-2 border-[var(--surface,#fff)] [box-sizing:content-box] [animation:ap-badge-pop_.35s_cubic-bezier(.16,1.4,.3,1)_both,ap-soft-pulse_2.2s_ease-in-out_1.2s_infinite]">{unread > 9 ? '9+' : unread}</span> : null}
            </Link>
            <button type="button" className={ICON_BTN} onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
              <span key={theme} className={TOGGLE_ICO}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} /></span>
            </button>
            <Link href="/app/account" className="inline-flex rounded-full p-[2px] bg-[linear-gradient(135deg,rgba(213,113,76,.8),rgba(212,155,126,.8))]" aria-label="Account">
              <span className={AVATAR} style={{ width: 34, height: 34 }}><img src={`/robots/${avatarKind}.svg`} alt="" /></span>
            </Link>
          </div>
        </header>
        <main key={pathname} className="w-full max-w-[1180px] mx-auto px-7 pt-[26px] pb-[72px] flex-1 min-[1360px]:pr-24! [animation:ap-page-enter_.36s_cubic-bezier(.16,1,.3,1)_both]">{children}</main>
      </div>

      <nav className="hidden" aria-label="Quick navigation">
        <Link href="/app" className={pathname === '/app' ? 'on' : ''}><Icon name="home" size={21} /><span>{L.home}</span></Link>
        <Link href="/app/bots" className={pathname.startsWith('/app/bots') ? 'on' : ''}><Icon name="bot" size={21} /><span>{L.robots}</span></Link>
        <Link href="/app/positions" className={pathname.startsWith('/app/positions') ? 'on' : ''}><span><Icon name="fleet" size={22} /></span><small>{L.fleet}</small></Link>
        <Link href="/app/topup" className={pathname.startsWith('/app/topup') ? 'on' : ''}><Icon name="topup" size={21} /><span>{L.topup}</span></Link>
        <Link href="/app/account" className={pathname.startsWith('/app/account') ? 'on' : ''}><Icon name="user" size={21} /><span>{L.account}</span></Link>
      </nav>

      {/* Desktop floating dock */}
      <div className="hidden min-[1360px]:flex fixed right-4 top-1/2 [transform:translateY(-50%)] z-40 flex-col gap-2 px-[7px] py-2 rounded-[26px] bg-[color-mix(in_srgb,var(--surface,#fff)_97%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_9%,transparent)] [box-shadow:0_18px_44px_-20px_rgba(46,30,20,.35)] [animation:ap-dock-in_.5s_.2s_cubic-bezier(.16,1,.3,1)_both]" aria-label="Quick tools">
        <button type="button" className={DOCK_BTN} onClick={openTop10} aria-label="Top 10 leaderboard">
          <span className={`${DOCK_IC} text-[#B77900] bg-[var(--ap-gold-soft)] dark:text-[#F2CE8E]`}><Icon name="trophy" size={18} /></span>
          <span>Top 10</span>
        </button>
        <Link href="/app/download" className={DOCK_BTN} aria-label="Get the app">
          <span className={`${DOCK_IC} bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] text-ink`}><img src="/brand/emotradex-mark-256.webp" alt="" className="w-[26px] h-[26px] object-contain" /></span>
          <span>Get app</span>
        </Link>
        <button type="button" className={DOCK_BTN} onClick={openChat} aria-label="Open live chat">
          <span className={`${DOCK_IC} text-[#0C8F73] bg-[var(--ap-green-soft)] after:content-[''] after:absolute after:right-px after:top-px after:w-2 after:h-2 after:rounded-full after:bg-[#3AA76D] after:border-2 after:border-[var(--surface,#fff)] after:[animation:ap-soft-pulse_2s_ease-in-out_infinite]`}><Icon name="chat" size={18} /></span>
          <span>Chat</span>
        </button>
      </div>

      {chatPanel}
      {top10Modal}
      {toastHost}

      <ConfettiHost />
    </div>
  );
}
