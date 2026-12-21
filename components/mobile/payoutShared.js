'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils.js';

const CH_META = {
  gcash: { label: 'GCash', color: '#0B63F6' },
  qrph: { label: 'QR Ph', color: '#C8102E' },
  maya: { label: 'maya', color: '#0A9E54' },
  gotyme: { label: 'GoTyme', color: '#0E7C86' },
};
const CH_RATIO = { gcash: 0.86, qrph: 0.8, maya: 1, gotyme: 1.12 };
const IMG_KINDS = ['svg', 'png'];

export const WALLET_KINDS = ['ewallet', 'bank'];
export const EWALLET_CHANNELS = ['gcash', 'maya', 'gotyme'];
export const KIND_LABEL = { ewallet: 'E-wallet', bank: 'Bank' };
export const CH_LABEL = { gcash: 'GCash', maya: 'Maya', gotyme: 'GoTyme' };

export function kindLabel(kind) {
  return KIND_LABEL[kind] || kind;
}

export function channelLabel(w) {
  if (!w) return '';
  if (w.kind === 'bank' || w.channel === 'bank') return w.bank || 'Bank';
  return CH_LABEL[w.channel] || w.channel || '';
}

export function stripNumber(value) {
  return String(value || '').replace(/[\s-]/g, '');
}

export function formatFullAccount(value) {
  const s = String(value || '');
  if (/^09\d{9}$/.test(s)) return `${s.slice(0, 4)} ${s.slice(4, 7)} ${s.slice(7)}`;
  return s.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function maskNum(value) {
  const s = String(value || '');
  if (s.length <= 4) return s;
  return `•••• ${s.slice(-4)}`;
}

export const HOLDER_RE = /^[\p{L}\p{M}'.\- ]{2,60}$/u;

export function normalizeSearch(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
    document.body.appendChild(ta);
    try {
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length);
      return document.execCommand('copy');
    } finally {
      ta.remove();
    }
  } catch {
    return false;
  }
}

export function Brand({ channel, height = 22, className = '', tile = false, large = false }) {
  const [stage, setStage] = useState(0);
  const meta = CH_META[channel];
  const wordClass = cn(
    'leading-none tracking-[-.02em]',
    tile ? 'text-[12px] font-black' : 'text-[17px] font-extrabold'
  );
  if (!meta) {
    return <span className={wordClass}>{channel === 'bank' ? 'Bank' : String(channel || '')}</span>;
  }
  if (stage >= IMG_KINDS.length) {
    return <span className={wordClass} style={{ color: meta.color }}>{meta.label}</span>;
  }
  return (
    <img
      className={cn(
        tile
          ? ['block w-auto h-auto [object-fit:contain]', large ? 'max-w-[44px]' : 'max-w-[38px]']
          : 'block h-[22px] w-auto max-w-full [object-fit:contain]',
        className
      )}
      src={`/brand/pay/${channel}.${IMG_KINDS[stage]}`}
      alt={meta.label}
      height={Math.round(height * (CH_RATIO[channel] || 1))}
      onError={() => setStage((s) => s + 1)}
    />
  );
}

export function BankMark({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 9.2 12 4.5l8.5 4.7" />
      <path d="M4.5 9.5h15" />
      <path d="M6.5 10v7M10 10v7M14 10v7M17.5 10v7" />
      <path d="M4 19.5h16" />
    </svg>
  );
}

export function WalletTile({ w, big = false, h, className = '' }) {
  const isBank = w?.kind === 'bank' || w?.channel === 'bank';
  const isLarge = !!big;
  const tileClass = cn(
    'flex-none grid place-items-center overflow-hidden border',
    isLarge
      ? 'w-[54px] h-[54px] rounded-[16px] shadow-[0_0_0_4px_rgba(255,255,255,.06),0_10px_26px_-8px_rgba(222,142,113,.7)]'
      : 'w-[46px] h-[46px] rounded-[14px] shadow-[0_6px_14px_-8px_rgba(97,63,43,.35)]',
    isBank
      ? 'text-[#0F766E] bg-[linear-gradient(160deg,#F0FDFA,#F6EFE8)] border-[rgba(50,32,22,.08)] dark:text-[#5EEAD4] dark:bg-[linear-gradient(160deg,#342217,#3E281C)] dark:border-[rgba(255,255,255,.08)]'
      : 'bg-white border-[rgba(50,32,22,.08)]',
    className
  );
  if (isBank) {
    return (
      <span className={tileClass}>
        <BankMark size={isLarge ? 26 : 20} />
      </span>
    );
  }
  return (
    <span className={tileClass}>
      <Brand channel={w?.channel} height={h ?? (isLarge ? 22 : 20)} tile large={isLarge} />
    </span>
  );
}

export function SavedToast({ text, onDone }) {
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => doneRef.current?.(), 2600);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <div
      className="fixed z-[90] left-1/2 top-[calc(16px_+_env(safe-area-inset-top,0px))] [transform:translateX(-50%)] flex items-center gap-[10px] pt-[10px] pr-4 pb-[10px] pl-3 rounded-[999px] bg-[var(--pw-card,#fff)] text-[var(--pw-ink,#322016)] border border-[var(--pw-up-line,#BFE8D2)] shadow-[0_18px_40px_-16px_rgba(18,163,107,.55)] text-[14px] font-bold [animation:pw-toast_.45s_var(--pw-spring)_both] motion-reduce:[animation-duration:.01ms]! motion-reduce:[animation-iteration-count:1]! motion-reduce:[animation-delay:0s]! motion-reduce:[transition-duration:.01ms]!"
      role="status"
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="11"
          className="fill-[var(--pw-up,#3AA76D)] [transform-origin:center] [animation:pw-pop-c_.4s_var(--pw-spring)_both] motion-reduce:[animation-duration:.01ms]! motion-reduce:[animation-iteration-count:1]! motion-reduce:[animation-delay:0s]! motion-reduce:[transition-duration:.01ms]!"
        />
        <path
          d="M7 12.4l3.3 3.3L17.2 8.6"
          className="fill-none [stroke:#fff] [stroke-width:2.6] [stroke-linecap:round] [stroke-linejoin:round] [stroke-dasharray:18] [stroke-dashoffset:18] [animation:pw-draw_.4s_ease-out_.2s_forwards] motion-reduce:[animation-duration:.01ms]! motion-reduce:[animation-iteration-count:1]! motion-reduce:[animation-delay:0s]! motion-reduce:[transition-duration:.01ms]! motion-reduce:[stroke-dashoffset:0]"
        />
      </svg>
      <span>{text}</span>
    </div>
  );
}
