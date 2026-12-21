'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import Robot from '../../components/Robot.js';
import Brand from '../../components/Brand.js';
import Flag from '../../components/Flag.js';
import { Button } from '../../components/ui/button.js';
import { Input } from '../../components/ui/input.js';
import { Field } from '../../components/ui/field.js';
import { IconButton } from '../../components/ui/icon-button.js';
import { cn } from '../../lib/utils.js';

const TEXT = {
  en: {
    h1a: 'Meet your ', h1b: 'robots',
    sub: 'Log in to put your fleet to work and see today’s payouts.',
    login: 'Log in', create: 'Create account',
    phone: 'Phone number', password: 'Password', pwPh: 'Your password',
    show: 'Show password', hide: 'Hide password',
    logging: 'Logging in…',
    forgot: 'Forgot password?',
    say: 'Hi! Log in and let’s put your fleet to work.',
    joinEye: 'Welcome bonus', joinCap: 'Unlocks when you own a robot',
    cta: 'Get my ₱50 · Sign up',
    perks: [['₱50', 'Welcome bonus'], ['8', 'Robots'], ['Daily', 'Payouts']],
    trust: [['8 robots', 'Pick your fleet'], ['Daily', 'Payouts'], ['Secure', 'Sign-in']],
    wrong: 'Wrong username or password.',
    invalidPhone: 'Enter your 10-digit mobile number, like 9171234567.',
    pwReq: 'Enter your password.',
    generic: 'Something went wrong. Try again.',
  },
};

const MATES = [
  { kind: 'titan', cls: 'l row3 e-hop far', d: '2s', sz: 96, h: 104, glow: '#FFB84A' },
  { kind: 'radar', cls: 'l row2 e-slide', d: '1.75s', sz: 96, h: 104, glow: '#E8A37F' },
  { kind: 'volt', cls: 'l row1 e-drop', d: '1.45s', sz: 96, h: 104, glow: '#F0BE62' },
  { kind: 'zippy', cls: 'r row1 e-run', d: '1.6s', sz: 96, h: 104, glow: '#D97757', hover: true },
  { kind: 'forge', cls: 'r row2 e-drop', d: '1.9s', sz: 96, h: 104, glow: '#FFC56B' },
  { kind: 'sprout', cls: 'r row3 e-hop far', d: '2.1s', sz: 96, h: 104, glow: '#C9A07E' },
];

function normalizePhoneInput(raw) {
  let t = String(raw || '').replace(/\D/g, '');
  if (t.startsWith('63') && t.length > 10) t = t.slice(2);
  t = t.replace(/^0+/, '').slice(0, 10);
  return t;
}

const FOCUS_RING = 'focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]';

export default function LoginClient({ initialTab = 'login' }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [tab, setTab] = useState(initialTab === 'join' ? 'join' : 'login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState('light');
  const [staged, setStaged] = useState(true);
  const stageRef = useRef(null);
  const abortRef = useRef(null);
  const t = TEXT.en;

  useEffect(() => {
    try {
      const th = document.documentElement.dataset.theme || (localStorage.getItem('bota-theme') === 'dark' ? 'dark' : 'light');
      setTheme(th);
    } catch {}
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (reduced || (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) setStaged(false);
  }, [reduced]);

  const phoneValid = /^9\d{9}$/.test(phone);
  const phoneOk = phoneValid ? 'ok' : phone ? 'bad' : '';

  function changeTab(next) {
    setTab(next);
    setError('');
    if (next === 'join') {
      try { router.prefetch && router.prefetch('/signup'); } catch {}
    }
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      document.documentElement.dataset.theme = next;
      localStorage.setItem('bota-theme', next);
      const metas = document.querySelectorAll('meta[name="theme-color"]');
      metas.forEach((m) => m.setAttribute('content', next === 'dark' ? '#17120F' : '#FFFDFB'));
    } catch {}
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (busy || abortRef.current) return;
    setError('');
    if (!phoneValid) {
      setError(t.invalidPhone);
      return;
    }
    if (!password) {
      setError(t.pwReq);
      return;
    }
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: phone, password }),
        signal: ac.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (ac.signal.aborted) return;
      if (!res.ok) {
        setError(data.error || t.wrong);
        setBusy(false);
        abortRef.current = null;
        return;
      }
      const role = data.role;
      let dest = '/app';
      if (role === 'admin' || role === 'csr') {
        dest = data.must_change_password ? '/admin/password' : '/admin';
      } else if (data.must_change_password) {
        dest = '/app/account/password?force=1';
      }
      abortRef.current = null;
      router.replace(dest);
      router.refresh();
    } catch {
      if (ac.signal.aborted) return;
      setError(t.generic);
      setBusy(false);
      abortRef.current = null;
    }
  }

  const shortMobile = '[@media(max-width:519.98px)_and_(max-height:700px)]';
  const small = '[@media(max-width:519.98px)]';

  return (
    <main className="auth-root relative flex min-h-[100dvh] flex-col overflow-hidden [background:linear-gradient(180deg,#FFF8F2,#F6E7DF_45%,#FFFDFB)] text-ink dark:[background:linear-gradient(180deg,#231A15,#17120F_60%,#120E0B)] dark:text-[#F7F1EA] animate-[lg-page-in_.5s_cubic-bezier(.2,.7,.2,1)_backwards] motion-reduce:animate-none selection:bg-[rgba(217,119,87,.45)] selection:text-fg dark:selection:bg-[rgba(229,138,107,.35)]">
      <span className="auth-mesh" aria-hidden="true"><i className="m1" /><i className="m2" /><i className="m3" /></span>
      <span className="auth-dots" />
      <div className="relative z-[6] flex items-center justify-between gap-[10px] p-[16px_20px] [@media(max-width:519.98px)]:p-[10px_14px_4px_16px] [@media(max-width:519.98px)_and_(max-height:700px)]:pb-0! [@media(max-width:519.98px)_and_(max-height:700px)]:pt-[6px]!">
        <Brand className="[@media(max-width:340px)]:gap-[7px]! [@media(max-width:340px)]:min-w-0 [@media(max-width:340px)]:[&_.botmark]:size-[30px] [@media(max-width:340px)]:[&_.exword]:h-[15px]! [@media(max-width:340px)]:[&_.exword]:w-auto!" />
        <div className="flex items-center gap-[8px] flex-none">
          <IconButton
            variant="tool"
            pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
              </svg>
            )}
          </IconButton>
        </div>
      </div>

      <div className="relative z-[2] mx-auto flex w-full max-w-[440px] flex-1 flex-col px-[20px] pb-[28px] min-[900px]:max-w-[1100px] min-[900px]:flex-row min-[900px]:items-center min-[900px]:gap-[48px] min-[900px]:pb-[60px] [@media(max-width:519.98px)]:justify-center [@media(max-width:519.98px)]:px-[16px] [@media(max-width:519.98px)]:pb-[max(12px,env(safe-area-inset-bottom))]">
        <div ref={stageRef} className={`auth-stage${staged ? ' auth-cs' : ''}`} title="Tap to skip" onClick={() => staged && setStaged(false)}>
          <span className="auth-beams" aria-hidden="true"><i className="b1" /><i className="b2" /><i className="b3" /></span>
          <span className="auth-floor" aria-hidden="true" />
          <div className="auth-scene">
            {MATES.map((m) => (
              <div key={m.kind} className={`auth-mate ${m.cls}`} style={{ '--d': m.d }}>
                <div className="auth-enter">
                  <div className="auth-hf">
                    <div className="auth-act">
                      <Robot kind={m.kind} size={m.sz} hover={!!m.hover} glow={m.glow} style={{ width: m.sz, height: m.h }} />
                    </div>
                  </div>
                </div>
                <span className="auth-shadow" />
                <span className="auth-dust" aria-hidden="true"><i /><i /><i /></span>
              </div>
            ))}
            <div className="auth-ped" aria-hidden="true">
              <span className="auth-cone" />
              <span className="auth-ped-top" />
              <span className="auth-scan" style={{ backgroundPosition: '0% 0%' }} />
              <span className="auth-ped-ring" />
              <span className="auth-ped-ring r2" />
            </div>
            <div className="auth-hero">
              <div className="auth-wake">
                <div className="auth-hf">
                  <div className="auth-act">
                    <Robot kind="nova" size={210} talk sleep style={{ width: 210, height: 227.5 }} />
                  </div>
                </div>
              </div>
              <span className="auth-burst" aria-hidden="true">
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
                  <i key={a} style={{ '--a': `${a}deg` }} />
                ))}
              </span>
            </div>
          </div>
          <span className="auth-clap" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
          <span className="auth-coins" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (<span key={i} className="auth-coin" style={{ '--i': i }}><i>₱</i></span>))}
            <span className="auth-coin idle"><i>₱</i></span>
          </span>
          <span className="auth-ticks" aria-hidden="true">
            <span className="auth-tick" style={{ '--i': 0 }}>+₱50</span>
            <span className="auth-tick" style={{ '--i': 1 }}>+₱120</span>
            <span className="auth-tick" style={{ '--i': 2 }}>+₱80</span>
            <span className="auth-tick idle" />
            <span className="auth-pay"><b>+₱1,250</b> today</span>
          </span>
          <p className="auth-say"><b>Nova</b>{t.say}</p>
        </div>

        <div className="relative z-[5] min-[900px]:flex-1 min-[900px]:max-w-[420px]">
          <h1 className="m-[10px_0_4px] text-[clamp(34px,9vw,44px)] leading-[1.04] tracking-[-.03em] font-black text-ink dark:text-[#F7F1EA] [@media(max-width:519.98px)]:mt-[2px] [@media(max-width:519.98px)]:mb-[8px] [@media(max-width:519.98px)]:text-[24px] [@media(max-width:519.98px)]:whitespace-nowrap [@media(max-width:519.98px)_and_(max-height:700px)]:mt-0! [@media(max-width:519.98px)_and_(max-height:700px)]:mb-[6px]! [@media(max-width:519.98px)_and_(max-height:700px)]:text-[21px]!">
            {t.h1a}<em className="not-italic bg-[linear-gradient(100deg,var(--primary),var(--accent))] bg-clip-text text-transparent">{t.h1b}</em>
          </h1>
          <p className="m-[0_0_16px] text-muted dark:text-[#C9BBAE] text-[15.5px] leading-[1.45] [@media(max-width:519.98px)]:mb-[10px]! [@media(max-width:519.98px)]:text-[13px]! [@media(max-width:519.98px)]:leading-[1.35]!">{t.sub}</p>
          <div className="rounded-[24px] border border-solid border-line bg-[rgba(255,255,255,.82)] p-[10px_14px_14px] backdrop-blur-[14px] [box-shadow:0_24px_50px_-20px_rgba(107,79,59,.28)] dark:border-[#3A2E25] dark:bg-[rgba(36,29,23,.84)] [@media(max-width:519.98px)_and_(max-height:700px)]:rounded-[22px]! [@media(max-width:519.98px)_and_(max-height:700px)]:p-[8px_12px_12px]!" data-tab={tab}>
            <div className="relative mt-[8px] grid grid-cols-[repeat(2,minmax(0,1fr))] rounded-[16px] bg-surface p-[4px] dark:bg-[#241D17]" role="tablist" aria-label="Log in or create account">
              <motion.span
                initial={false}
                animate={{ x: tab === 'join' ? '100%' : '0%' }}
                transition={{ duration: 0 }}
                className="absolute left-[4px] top-[4px] bottom-[4px] w-[calc(50%_-_4px)] rounded-[12px] bg-white dark:bg-[#2E231C] [box-shadow:0_1px_2px_rgba(43,33,24,.06),0_6px_14px_-8px_rgba(107,79,59,.35)] [transition:transform_.32s_cubic-bezier(.2,.8,.2,1)] motion-reduce:[transition:none]"
                aria-hidden="true"
              />
              <button
                type="button"
                role="tab"
                id="lg-t-login"
                aria-controls="lg-p-login"
                aria-selected={tab === 'login'}
                tabIndex={tab === 'login' ? 0 : -1}
                onClick={() => changeTab('login')}
                className={cn(
                  'relative z-[1] min-h-[46px] cursor-pointer whitespace-nowrap rounded-[12px] [border:0] bg-transparent p-[0_6px] [font-family:inherit] [line-height:inherit] text-[14.5px] font-extrabold [transition:color_.2s] focus-visible:[outline:2px_solid_var(--primary)] focus-visible:[outline-offset:1px] [@media(max-width:519.98px)_and_(max-height:700px)]:min-h-[42px]! [@media(max-width:340px)]:p-[0_1px]! [@media(max-width:340px)]:text-[12.5px]! [@media(max-width:340px)]:tracking-[-.02em]!',
                  tab === 'login' ? 'text-ink dark:text-[#F7F1EA]' : 'text-muted dark:text-[#C9BBAE]'
                )}
              >{t.login}</button>
              <button
                type="button"
                role="tab"
                id="lg-t-join"
                aria-controls="lg-p-join"
                aria-selected={tab === 'join'}
                tabIndex={tab === 'join' ? 0 : -1}
                onClick={() => changeTab('join')}
                className={cn(
                  'relative z-[1] min-h-[46px] cursor-pointer whitespace-nowrap rounded-[12px] [border:0] bg-transparent p-[0_6px] [font-family:inherit] [line-height:inherit] text-[14.5px] font-extrabold [transition:color_.2s] focus-visible:[outline:2px_solid_var(--primary)] focus-visible:[outline-offset:1px] [@media(max-width:519.98px)_and_(max-height:700px)]:min-h-[42px]! [@media(max-width:340px)]:p-[0_1px]! [@media(max-width:340px)]:text-[12.5px]! [@media(max-width:340px)]:tracking-[-.02em]!',
                  tab === 'join' ? 'text-ink dark:text-[#F7F1EA]' : 'text-[#8A5A00]! dark:text-[#E9B05B]! bg-[linear-gradient(110deg,rgba(230,162,60,.18),rgba(217,119,87,.1))]'
                )}
              >
                <span className={cn('block overflow-hidden text-ellipsis', tab === 'join' && 'bg-[linear-gradient(100deg,var(--primary),var(--accent))] bg-clip-text text-transparent')}>{t.create}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-[-12px] right-[-2px] inline-flex items-baseline gap-[3px] rounded-[999px] bg-[linear-gradient(110deg,#E6A23C,#F0BE62)] p-[4px_8px] text-[12px] leading-none font-black text-[#3B2200] tabular-nums [font-feature-settings:\'tnum\'] [box-shadow:0_6px_14px_-6px_rgba(230,162,60,.9),inset_0_1px_0_rgba(255,255,255,.55)] [@media(max-width:340px)]:right-[-4px]! [@media(max-width:340px)]:p-[4px_7px]! [@media(max-width:340px)]:text-[11.5px]!',
                    tab !== 'join' && 'animate-[lgnudge_3.2s_ease-in-out_1.2s_infinite] motion-reduce:animate-none'
                  )}
                ><small className="text-[9px] font-black tracking-[.09em]">FREE</small>₱50</span>
              </button>
            </div>
            <div className="relative mt-[12px] grid [@media(max-width:519.98px)_and_(max-height:700px)]:mt-[10px]!">
              <motion.form
                initial={false}
                animate={{ opacity: tab === 'login' ? 1 : 0, x: tab === 'login' ? 0 : -12 }}
                transition={{ duration: 0 }}
                className={cn('min-w-0 [grid-area:1/1] [transition:opacity_.22s_ease,transform_.3s_cubic-bezier(.2,.8,.2,1)] motion-reduce:[transition:none]', tab !== 'login' && 'invisible pointer-events-none')}
                id="lg-p-login"
                role="tabpanel"
                aria-labelledby="lg-t-login"
                onSubmit={onSubmit}
                noValidate
                inert={tab !== 'login' ? true : undefined}
              >
                <Field
                  label={t.phone}
                  prefix={
                    <span className="flex-none inline-flex items-center gap-[6px] rounded-[10px] bg-secondary p-[4px_10px_4px_8px] text-[15px] font-extrabold text-accent"><Flag code="ph" />+63</span>
                  }
                >
                  <Input
                    variant="auth"
                    className="pt-[2px] text-[16.5px] [@media(max-width:519.98px)_and_(max-height:700px)]:text-[16px]!"
                    type="tel"
                    inputMode="tel"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck="false"
                    placeholder="9XX XXX XXXX"
                    required
                    value={phone}
                    data-state={phoneOk}
                    onChange={(e) => setPhone(normalizePhoneInput(e.target.value))}
                  />
                </Field>
                <Field
                  label={t.password}
                  right={
                    <button
                      type="button"
                      aria-label={showPw ? t.hide : t.show}
                      className="absolute right-[10px] top-1/2 [transform:translateY(-50%)] [border:0] bg-transparent p-[8px] text-muted cursor-pointer focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]"
                      onClick={() => setShowPw((v) => !v)}
                    >
                      {showPw ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.3 6.3A17.4 17.4 0 0 0 2 12s3.5 7 10 7c1.4 0 2.7-.3 3.9-.8" /></svg>
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                      )}
                    </button>
                  }
                >
                  <Input
                    variant="auth"
                    hasRight
                    className="text-[16.5px] [@media(max-width:519.98px)_and_(max-height:700px)]:text-[16px]!"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t.pwPh}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </Field>
                {error ? <p className="m-0 mb-[12px] rounded-[12px] bg-[var(--bad-bg)] p-[10px_12px] text-[13.5px] font-semibold text-[var(--bad-ink)]" role="alert">{error}</p> : null}
                <div className="m-[-2px_2px_8px] flex items-center justify-between text-[13.5px]">
                  <span />
                  <Link className="font-bold text-primary no-underline focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]" href="/forgot-password">{t.forgot}</Link>
                </div>
                <Button type="submit" variant="auth" disabled={busy} className="[@media(max-width:519.98px)_and_(max-height:700px)]:p-[13px]!">
                  {busy ? t.logging : t.login}
                </Button>
              </motion.form>

              <motion.div
                initial={false}
                animate={{ opacity: tab === 'join' ? 1 : 0, x: tab === 'join' ? 0 : 12 }}
                transition={{ duration: 0 }}
                className={cn('min-w-0 [grid-area:1/1] [transition:opacity_.22s_ease,transform_.3s_cubic-bezier(.2,.8,.2,1)] motion-reduce:[transition:none]', tab !== 'join' && 'invisible pointer-events-none')}
                id="lg-p-join"
                role="tabpanel"
                aria-labelledby="lg-t-join"
                inert={tab !== 'join' ? true : undefined}
              >
                <div className="relative isolate flex items-center gap-[10px] overflow-hidden rounded-[18px] p-[8px_12px_8px_8px] [background:radial-gradient(110px_80px_at_12%_40%,rgba(246,216,184,.5),transparent_70%),radial-gradient(rgba(255,255,255,.13)_1px,transparent_1.5px)_0_0/11px_11px,linear-gradient(118deg,#B85E40,#D97757_50%,#6B4F3B)] [box-shadow:inset_0_1px_0_rgba(255,255,255,.28),0_14px_26px_-16px_rgba(107,79,59,.55)] [@media(max-width:519.98px)_and_(max-height:700px)]:p-[6px_12px_6px_6px]">
                  <span className="absolute w-px h-px overflow-hidden [clip:rect(0_0_0_0)] whitespace-nowrap">Welcome bonus: get ₱50.00 free as soon as you sign up. It unlocks when you own a robot.</span>
                  <span className="flex-none grid size-[58px] place-items-center leading-[0] [&_svg]:size-[58px]" aria-hidden="true">
                    <Robot kind="sprout" size={64} glow="#C9A07E" style={{ width: 64, height: 69.33 }} />
                  </span>
                  <span className="relative z-[2] flex-1 min-w-0 flex flex-col items-start leading-none" aria-hidden="true">
                    <small className="text-[10px] font-extrabold tracking-[.16em] uppercase text-[#F6D8C4]">{t.joinEye}</small>
                    <b style={{ backgroundPosition: '-160% 0, 0% 0%' }} className="inline-block m-[3px_0_3px_-1px] text-[30px] font-black tracking-[-.03em] tabular-nums [font-feature-settings:'tnum','tnum'] [transform-origin:20%_70%] [background-image:linear-gradient(105deg,transparent_38%,rgba(255,255,255,.95)_50%,transparent_62%),linear-gradient(180deg,#FFF4DC,#F6D8A8_30%,#E6A23C_52%,#C9820A_70%,#F2CE8E_88%,#FFF1D8)] [background-size:250%_100%,auto] [background-repeat:no-repeat,repeat] bg-clip-text text-transparent [filter:drop-shadow(0_2px_0_rgba(60,30,10,.45))_drop-shadow(0_6px_10px_rgba(230,162,60,.28))] [@media(max-width:519.98px)_and_(max-height:700px)]:text-[26px]!"><i className="not-italic text-[18px] mr-[2px] [vertical-align:7px]">₱</i>50<s className="no-underline text-[14px] tracking-normal ml-[1px]">.00</s></b>
                    <span className="text-[11.5px] font-semibold text-[rgba(255,255,255,.9)] tracking-[.005em]">{t.joinCap}</span>
                  </span>
                  <span className="absolute z-[3] top-[11px] right-[-26px] w-[96px] p-[3px_0] [transform:rotate(38deg)] text-center text-[10px] font-black tracking-[.2em] text-[#5B2A00] bg-[linear-gradient(180deg,#F6D8A8,#E6A23C_55%,#C9820A)] [box-shadow:0_3px_8px_-2px_rgba(60,30,10,.45),inset_0_1px_0_rgba(255,255,255,.7)]" aria-hidden="true">FREE</span>
                </div>
                <ul className="perks m-[10px_0_12px] grid list-none grid-cols-[repeat(3,1fr)] gap-[6px] p-0 [@media(max-width:519.98px)_and_(max-height:700px)]:m-[8px_0_10px]!">
                  {t.perks.map(([a, b]) => (
                    <li key={b} className="flex flex-col items-center rounded-[12px] border border-solid border-line bg-[rgba(217,119,87,.08)] p-[6px_2px] text-center">
                      <b className="text-[13px] font-extrabold tabular-nums [font-feature-settings:'tnum'] [@media(max-width:340px)]:text-[12px]!">{a}</b>
                      <small className="text-[10.5px] font-semibold text-muted dark:text-[#C9BBAE]">{b}</small>
                    </li>
                  ))}
                </ul>
                <Button as={Link} href="/signup" variant="gold" className="p-[15px] rounded-[16px] [@media(max-width:519.98px)_and_(max-height:700px)]:p-[13px]!">
                  <span>{t.cta}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Button>
              </motion.div>
            </div>
          </div>
          <ul className="m-[18px_0_0] grid list-none grid-cols-[repeat(3,1fr)] rounded-[18px] border border-solid border-line bg-[rgba(255,253,251,.65)] p-[12px_6px] dark:bg-[rgba(36,29,23,.6)] [@media(max-width:519.98px)]:hidden [@media(max-width:519.98px)_and_(min-height:800px)]:grid! [@media(max-width:519.98px)_and_(min-height:800px)]:mt-[12px]! [@media(max-width:519.98px)_and_(min-height:800px)]:p-[8px_6px]!">
            {t.trust.map(([b, s], i) => (
              <li key={b} className={cn('relative flex flex-col items-center gap-[1px] text-center', i > 0 && "before:content-[''] before:absolute before:left-0 before:top-[8px] before:bottom-[8px] before:w-px before:bg-[#E0DAD6]")}>
                <i className="mb-[5px] grid size-[34px] place-items-center rounded-[11px] bg-[linear-gradient(140deg,rgba(217,119,87,.2),rgba(107,79,59,.2))] text-primary dark:text-[#E8B39A] [@media(max-width:519.98px)_and_(min-height:800px)]:hidden!">
                  {i === 0 ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="8" width="14" height="12" rx="3" /><path d="M12 8V5M9 4h6M9.5 13h.01M14.5 13h.01M9.5 16.5h5" /></svg>
                  ) : i === 1 ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 2.5" /></svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.4-3 7.4-7 9-4-1.6-7-4.6-7-9V6z" /><path d="M9 12l2 2 4-4" /></svg>
                  )}
                </i>
                <b className="text-[13.5px] font-extrabold text-ink dark:text-[#F7F1EA]">{b}</b>
                <small className="text-[11.5px] font-semibold text-muted">{s}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
