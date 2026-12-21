'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Icon from './icons.js';
import { countdown } from '../lib/format.js';

export async function api(url, { method = 'GET', body, signal, headers, ...rest } = {}) {
  const opts = { method, credentials: 'same-origin', cache: 'no-store', signal, headers: { ...(headers || {}) }, ...rest };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(url, opts);
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    throw new Error('Network error. Check your connection and try again.');
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (res.status === 401 && typeof window !== 'undefined' && !window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/signup')) {
    window.location.href = '/login';
  }
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status}).`);
    err.status = res.status;
    err.code = data?.code || null;
    err.data = data;
    throw err;
  }
  return data;
}

export function toast(message, type = 'ok') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('etx-toast', { detail: { message, type } }));
}

export function publishBalance(balance, opts = {}) {
  if (typeof window === 'undefined') return;
  if (balance == null || Number.isNaN(Number(balance))) return;
  window.dispatchEvent(new CustomEvent('etx:balance', { detail: { balance: Number(balance), animate: opts.animate !== false } }));
}

export function publishNotifications() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('etx:notifications'));
}

export function celebrate(opts = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('etx:celebrate', { detail: { count: 90, ...opts } }));
}

export function reducedMotion() {
  if (typeof window === 'undefined') return false;
  try { return !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches; } catch { return false; }
}

export function useApi(url, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!!url);
  const [error, setError] = useState('');
  const reqId = useRef(0);
  const abortRef = useRef(null);

  const reload = useCallback(async (opts = {}) => {
    if (!url) return null;
    const id = ++reqId.current;
    if (abortRef.current) { try { abortRef.current.abort(); } catch {} }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    abortRef.current = controller;
    let onExternalAbort = null;
    if (opts.signal && controller) {
      if (opts.signal.aborted) controller.abort();
      else {
        onExternalAbort = () => controller.abort();
        opts.signal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }
    if (!opts.silent) { setLoading(true); }
    if (!opts.keepError) setError('');
    try {
      const result = await api(url, { signal: controller ? controller.signal : opts.signal });
      if (id === reqId.current) {
        setData(result);
        const bal = result?.balance ?? result?.stats?.balance ?? result?.user?.balance ?? result?.status?.balance;
        if (bal != null && Number.isFinite(Number(bal))) publishBalance(bal);
      }
      return result;
    } catch (e) {
      if (e?.name === 'AbortError') return null;
      if (id === reqId.current) setError(e.message || 'Could not load this page.');
      return null;
    } finally {
      if (onExternalAbort && opts.signal) {
        try { opts.signal.removeEventListener('abort', onExternalAbort); } catch {}
      }
      if (id === reqId.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, ...deps]);

  useEffect(() => {
    reload();
    return () => {
      reqId.current++;
      if (abortRef.current) {
        try { abortRef.current.abort(); } catch {}
        abortRef.current = null;
      }
    };
  }, [reload]);

  return { data, loading, error, reload, setData };
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(iv);
  }, [intervalMs]);
  return now;
}

export function AnimatedNumber({
  value,
  format = (n) => Math.round(n).toLocaleString('en-PH'),
  duration = 760,
  className = '',
  as: Tag = 'span',
  ...rest
}) {
  const target = Number(value);
  const safeTarget = Number.isFinite(target) ? target : 0;
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    const start = fromRef.current;
    if (reducedMotion() || duration <= 0) {
      fromRef.current = safeTarget;
      setDisplay(safeTarget);
      return undefined;
    }
    let startTs = 0;
    cancelAnimationFrame(rafRef.current);
    const step = (ts) => {
      if (!startTs) startTs = ts;
      const p = Math.min(1, (ts - startTs) / Math.max(1, duration));
      const eased = 1 - Math.pow(1 - p, 3);
      const next = start + (safeTarget - start) * eased;
      fromRef.current = next;
      setDisplay(next);
      if (p < 1) rafRef.current = requestAnimationFrame(step);
      else { fromRef.current = safeTarget; setDisplay(safeTarget); }
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [safeTarget, duration]);

  return <Tag className={className} {...rest}>{format(display)}</Tag>;
}

export function Reveal({ as: Tag = 'div', delay = 0, className = '', style, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let done = false;
    let io = null;
    const show = () => {
      if (done) return;
      done = true;
      setShown(true);
      if (io) { try { io.disconnect(); } catch {} }
    };
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) show();
      }, { threshold: 0.05, rootMargin: '0px 0px -16px 0px' });
      io.observe(el);
    }
    // Fallback keeps full-page renders and screenshots from hiding content below the fold.
    const timer = setTimeout(show, 480);
    return () => {
      clearTimeout(timer);
      if (io) { try { io.disconnect(); } catch {} }
    };
  }, []);

  return (
    <Tag
      ref={ref}
      className={`[transition:opacity_.55s_ease_var(--rv-d,0ms),transform_.55s_cubic-bezier(.16,1,.3,1)_var(--rv-d,0ms)] ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${className}`.trim()}
      style={{ '--rv-d': `${delay}ms`, ...(style || {}) }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function ConfettiHost() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(0);
  const runningRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const size = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const colors = ['#22E5FF', '#8B5CF6', '#FFD45C', '#FF8CC8', '#3DDC97', '#FF9F43', '#5B9BFF', '#FFFFFF'];

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.vy += p.gravity;
        p.vx *= 0.992;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 1;
        if (p.life <= 0 || p.y > h + 40 || p.x < -60 || p.x > w + 60) {
          list.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, Math.min(1, p.life / 26));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.kind === 'coin') {
          const squish = Math.max(0.25, Math.abs(Math.cos(p.rot * 0.9)));
          ctx.scale(squish, 1);
          const grad = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
          grad.addColorStop(0, '#FFF0B8');
          grad.addColorStop(0.55, '#FFC93C');
          grad.addColorStop(1, '#E29214');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(120, 72, 0, .38)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = 'rgba(94, 54, 0, .78)';
          ctx.font = `800 ${Math.max(8, p.size * 1.08)}px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('₱', 0, 0.5);
        } else if (p.kind === 'ribbon') {
          ctx.fillStyle = p.color;
          if (typeof ctx.roundRect === 'function') {
            ctx.beginPath();
            ctx.roundRect(-p.size * 0.5, -p.size * 0.22, p.size, p.size * 0.44, 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.22, p.size, p.size * 0.44);
          }
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (list.length) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        runningRef.current = false;
        ctx.clearRect(0, 0, w, h);
      }
    };

    const onCelebrate = (e) => {
      if (reducedMotion()) return;
      const d = e?.detail || {};
      const count = Math.max(1, Math.min(180, Number(d.count) || 90));
      const ox = d.x != null ? Number(d.x) : w / 2;
      const oy = d.y != null ? Number(d.y) : h * 0.36;
      const spread = d.spread != null ? Number(d.spread) : 0.85;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 2 * spread;
        const speed = 5.5 + Math.random() * (d.power || 11);
        const coin = d.coins ? Math.random() < 0.72 : Math.random() < 0.24;
        const kind = coin ? 'coin' : Math.random() < 0.45 ? 'ribbon' : 'dot';
        particlesRef.current.push({
          x: ox + (Math.random() - 0.5) * 70,
          y: oy + (Math.random() - 0.5) * 26,
          vx: Math.cos(angle) * speed * (0.75 + Math.random() * 0.5),
          vy: Math.sin(angle) * speed * (0.8 + Math.random() * 0.45) - 2,
          gravity: 0.26 + Math.random() * 0.12,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.34,
          size: coin ? 7 + Math.random() * 5 : 5 + Math.random() * 6,
          color: colors[Math.floor(Math.random() * colors.length)],
          kind,
          life: 80 + Math.floor(Math.random() * 55),
        });
      }
      if (!runningRef.current) {
        runningRef.current = true;
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('etx:celebrate', onCelebrate);
    window.addEventListener('resize', size);
    return () => {
      window.removeEventListener('etx:celebrate', onCelebrate);
      window.removeEventListener('resize', size);
      cancelAnimationFrame(rafRef.current);
      runningRef.current = false;
      particlesRef.current = [];
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 w-[100vw] h-[100vh] pointer-events-none z-[9999]" aria-hidden="true" />;
}

export function Spinner({ label = 'Loading…', small = false }) {
  return (
    <div className={`inline-flex items-center font-semibold text-muted ${small ? 'text-[12px] gap-[7px]' : 'text-[13px] gap-[9px]'}`} role="status">
      <span className={`rounded-full border-[color-mix(in_srgb,var(--ap-ink)_12%,transparent)] [border-top-color:var(--ap-violet)] [animation:ap-spin_.8s_linear_infinite] flex-none ${small ? 'w-[14px] h-[14px] border-2' : 'w-[18px] h-[18px] border-[2.5px]'}`} aria-hidden="true" />
      {label ? <span>{label}</span> : null}
    </div>
  );
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="min-h-[48vh] md:min-h-[52vh] grid place-items-center p-[30px_16px]" role="status" aria-live="polite" aria-label={label}>
      <div className="flex flex-col items-center gap-4 [animation:ap-pop-in_.3s_ease_both]">
        <div className="relative w-[86px] h-[86px] grid place-items-center" aria-hidden="true">
          <span className="absolute inset-[4px] rounded-full border-2 border-dashed border-[rgba(221,140,110,.26)] [animation:ap-loader-spin_6s_linear_infinite]" />
          <span className="absolute inset-[15px] rounded-full border-2 border-solid border-[rgba(213,113,76,.42)] border-x-transparent [animation:ap-loader-spin_2.4s_linear_infinite_reverse]" />
          <span className="w-[50px] h-[50px] rounded-[16px] grid place-items-center bg-white [box-shadow:0_10px_24px_-10px_rgba(218,130,98,.55)] [animation:ap-float_2.4s_ease-in-out_infinite] overflow-hidden">
            <img src="/brand/emotradex-mark-256.webp" alt="" draggable="false" className="w-[38px] h-[38px] object-contain" />
          </span>
        </div>
        <div className="w-[190px] h-[7px] rounded-[99px] bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)] overflow-hidden relative" aria-hidden="true"><i className="absolute inset-y-0 left-0 w-[70%] rounded-[99px] bg-[linear-gradient(90deg,#D5714C,#CF8F6F)] [animation:ap-loader-brush_1.25s_ease-in-out_infinite]" /></div>
        <div className="font-mono text-[10.5px] font-bold tracking-[.2em] uppercase text-muted text-center">{label}</div>
      </div>
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-[10px] p-[12px_14px] rounded-[14px] bg-[var(--ap-red-soft)] text-[var(--ap-red)] border border-[color-mix(in_srgb,var(--ap-red)_20%,transparent)] text-[13px] font-semibold flex-wrap" role="alert">
      <Icon name="warning" size={18} />
      <span className="flex-1 min-w-[160px]">{message}</span>
      {onRetry ? <button type="button" className="relative overflow-hidden inline-flex items-center justify-center h-[34px] px-[13px] rounded-full border border-transparent bg-transparent text-[var(--ap-red)] text-[12.5px] font-[680] gap-[5px] cursor-pointer whitespace-nowrap" onClick={() => onRetry()}>Try again</button> : null}
    </div>
  );
}

export function PageHead({ eyebrow, title, sub, back, actions, icon }) {
  return (
    <div className="flex items-end justify-between gap-4 flex-wrap mb-[18px] md:mb-[22px]">
      <div className="min-w-0 flex flex-col items-start gap-[6px]">
        {back ? (
          <Link href={back.href} className="inline-flex items-center gap-[5px] text-[12.5px] font-[650] text-muted p-[4px_8px_4px_4px] rounded-[8px] mb-[2px] hover:text-ink hover:bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)]">
            <Icon name="arrowLeft" size={16} /> {back.label || 'Back'}
          </Link>
        ) : null}
        {eyebrow ? <span className="inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full">{eyebrow}</span> : null}
        <h1 className="flex items-center gap-[10px] text-[26px] md:text-[clamp(26px,3.1vw,34px)] leading-[1.1] font-[750] tracking-[-.035em]">
          {icon ? <span className="w-[40px] h-[40px] rounded-[13px] inline-grid place-items-center text-white bg-[linear-gradient(135deg,#D16239,#CF8F6F)] [box-shadow:0_10px_20px_-12px_rgba(217,126,93,.7)] flex-none"><Icon name={icon} size={22} /></span> : null}
          {title}
        </h1>
        {sub ? <p className="text-[13.5px] leading-[1.55] text-muted max-w-[640px]">{sub}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({ icon = 'spark', title, text, children }) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-[7px] p-[36px_20px]">
      <span className="w-[56px] h-[56px] rounded-[18px] grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-grad-soft)] mb-1"><Icon name={icon} size={26} /></span>
      <b className="text-[15px] font-bold">{title}</b>
      {text ? <p className="text-[12.5px] text-muted max-w-[360px] leading-[1.55]">{text}</p> : null}
      {children}
    </div>
  );
}

export function Modal({ open, onClose, title, sub, children, footer, size = 'md', className = '' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose && onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open || typeof document === 'undefined') return null;
  const dialog = (
    <div className={`fixed inset-0 z-[200] flex items-center justify-center p-[18px] bg-[rgba(20,13,9,.58)] backdrop-blur-[10px] [animation:ap-fade-in_.2s_ease_both] ${size === 'lg' ? 'wide' : ''}${size === 'sm' ? 'narrow' : ''}`} role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className={`w-full max-h-[calc(100dvh-36px)] flex flex-col bg-surface border border-line rounded-[28px] overflow-hidden [animation:ap-pop_.34s_cubic-bezier(.16,1.2,.3,1)_both] [box-shadow:0_40px_100px_-30px_rgba(23,15,11,.6),0_0_0_1px_rgba(255,255,255,.06)_inset] ${size === 'lg' ? 'max-w-[720px]' : size === 'sm' ? 'max-w-[380px]' : 'max-w-[460px]'} ${className}`.trim()} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
        <span className="hidden" aria-hidden="true" />
        <div className="flex items-start justify-between gap-3 p-[20px_20px_12px]">
          <div>
            <h3 className="text-[19px] font-[740] tracking-[-.03em]">{title}</h3>
            {sub ? <p className="text-[12.5px] text-muted mt-1 leading-[1.5]">{sub}</p> : null}
          </div>
          {onClose ? <button type="button" className="relative w-[38px] h-[38px] rounded-[12px] border border-line bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] text-ink inline-grid place-items-center cursor-pointer hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]" aria-label="Close" onClick={onClose}><Icon name="close" size={18} /></button> : null}
        </div>
        <div className="p-[6px_20px_20px] overflow-y-auto">{children}</div>
        {footer ? <div className="p-[14px_20px] border-t border-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)] flex justify-end gap-2 flex-wrap bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,transparent)] [&>button]:flex-1 md:[&>button]:flex-none">{footer}</div> : null}
      </div>
    </div>
  );
  return createPortal(dialog, document.body);
}

export function Segmented({ options, value, onChange, ariaLabel = 'Filter' }) {
  return (
    <div className="relative inline-flex items-center gap-[3px] p-1 rounded-[13px] bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={ariaLabel}>
      {options.map((o) => (
        <button key={o.id} type="button" role="tab" aria-selected={value === o.id} className={`relative overflow-hidden inline-flex items-center gap-[6px] h-[34px] px-[14px] rounded-[10px] border-0 text-[12.5px] font-[650] cursor-pointer whitespace-nowrap [transition:transform_.15s_ease,color_.18s_ease,background_.18s_ease,box-shadow_.18s_ease] ${value === o.id ? 'text-ink bg-surface [box-shadow:0_4px_12px_-6px_rgba(46,30,20,.28),0_0_0_1px_var(--ap-border)]' : 'text-muted bg-transparent hover:text-ink'}`} onClick={() => onChange(o.id)}>
          {o.label}{o.count != null ? <span className="text-[10.5px] font-[750] px-[6px] py-px rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)]">{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function Countdown({ to }) {
  useNow(30000);
  if (!to) return <span>—</span>;
  return <span>{countdown(to)}</span>;
}

export function Avatar({ kind = 'nova', size = 40, className = '', ring = false }) {
  return (
    <span className={`inline-grid place-items-center rounded-full overflow-hidden flex-none bg-[radial-gradient(circle_at_50%_25%,#F9F4EF,#F5EDE6_60%,#F0E3D7)] border border-[color-mix(in_srgb,#E0957A_30%,transparent)] dark:bg-[radial-gradient(circle_at_50%_25%,#563827,#3B271B_62%,#2C1D14)] ${ring ? '[box-shadow:0_0_0_3px_var(--surface,#fff),0_0_0_5px_color-mix(in_srgb,var(--ap-violet)_50%,transparent)]' : ''} ${className}`} style={{ width: size, height: size }}>
      <img src={`/robots/${kind}.svg`} alt="" aria-hidden="true" draggable="false" className="w-[128%] h-[128%] object-contain block translate-y-[7%]" />
    </span>
  );
}

export function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied', className = 'relative overflow-hidden inline-flex items-center justify-center gap-[5px] h-[34px] px-[13px] rounded-full border border-transparent text-[12.5px] font-[680] cursor-pointer whitespace-nowrap text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)]' }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);
  useEffect(() => () => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
  }, []);
  async function copy() {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        try { ta.select(); document.execCommand('copy'); }
        finally { ta.remove(); }
      }
      setCopied(true);
      toast('Copied to clipboard');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => { timerRef.current = null; setCopied(false); }, 1800);
    } catch {
      toast('Could not copy. Long-press or select the text instead.', 'error');
    }
  }
  return (
    <button type="button" className={className} onClick={copy}>
      <Icon name={copied ? 'copyCheck' : 'copy'} size={15} /> {copied ? copiedLabel : label}
    </button>
  );
}
