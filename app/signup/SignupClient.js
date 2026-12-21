'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Robot from '../../components/Robot.js';
import Brand from '../../components/Brand.js';
import Flag from '../../components/Flag.js';
import { Button } from '../../components/ui/button.js';
import { Input } from '../../components/ui/input.js';
import { Field } from '../../components/ui/field.js';
import { IconButton } from '../../components/ui/icon-button.js';
import { passwordProblem } from '../../lib/validation.js';
import { cn } from '../../lib/utils.js';

function normalizePhoneInput(raw) {
  let t = String(raw || '').replace(/\D/g, '');
  if (t.startsWith('63') && t.length > 10) t = t.slice(2);
  t = t.replace(/^0+/, '').slice(0, 10);
  return t;
}

export default function SignupClient({ initialRef = '' }) {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [refCode, setRefCode] = useState(initialRef || '');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState('light');
  const [bonus, setBonus] = useState(0);
  const abortRef = useRef(null);

  useEffect(() => {
    try {
      const th = document.documentElement.dataset.theme || (localStorage.getItem('bota-theme') === 'dark' ? 'dark' : 'light');
      setTheme(th);
      const r = new URLSearchParams(window.location.search).get('ref');
      if (r && !initialRef) setRefCode(r.toUpperCase().slice(0, 24));
      const rc = (r || initialRef || localStorage.getItem('alon_ref') || '').trim();
      if (rc) {
        try { localStorage.setItem('alon_ref', rc.toUpperCase()); } catch {}
      }
    } catch {}
  }, [initialRef]);

  useEffect(() => () => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const phoneValid = /^9\d{9}$/.test(phone);
  const phoneOk = phoneValid ? 'ok' : phone ? 'bad' : '';
  const pwProblem = password ? passwordProblem(password) : '';
  const pwOk = password && !pwProblem;
  const matchOk = confirm ? confirm === password : false;
  const valid = phoneValid && !!password && !pwProblem && confirm === password;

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

  useEffect(() => {
    const iv = setInterval(() => {
      setBonus((b) => (b + 1) % 51);
    }, 1800);
    return () => clearInterval(iv);
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    if (busy || abortRef.current) return;
    setError('');
    if (!phoneValid) {
      setError('Enter your 10-digit mobile number, like 9171234567.');
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    const problem = passwordProblem(password);
    if (problem) {
      setError(problem);
      return;
    }
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);
    try {
      let rc = refCode.trim();
      if (!rc) { try { rc = localStorage.getItem('alon_ref') || ''; } catch {} }
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: phone, password, confirm, referralCode: rc }),
        signal: ac.signal,
      });
      if (ac.signal.aborted) return;
      const data = await res.json().catch(() => ({}));
      if (ac.signal.aborted) return;
      if (!res.ok) {
        abortRef.current = null;
        setError(data.error || 'Could not create the account.');
        setBusy(false);
        if (data.code === 'bad_ref') setRefCode('');
        return;
      }
      const login = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: phone, password }),
        signal: ac.signal,
      });
      if (ac.signal.aborted) return;
      if (!login.ok) {
        abortRef.current = null;
        setBusy(false);
        setError('Account created. Sign in to continue.');
        router.replace('/login');
        return;
      }
      try { localStorage.setItem('bota-joined', '1'); localStorage.removeItem('alon_ref'); } catch {}
      abortRef.current = null;
      router.replace('/app?welcome=1');
      router.refresh();
    } catch (err) {
      if (ac.signal.aborted || err?.name === 'AbortError') return;
      abortRef.current = null;
      setBusy(false);
      setError('Something went wrong. Try again.');
    }
  }

  return (
    <main className="relative flex min-h-[100dvh] flex-col overflow-hidden [background:linear-gradient(180deg,#FFF8F2,#F6E7DF_45%,#FFFDFB)] text-ink dark:[background:linear-gradient(180deg,#231A15,#17120F_60%,#120E0B)] dark:text-[#F7F1EA] animate-[lg-page-in_.5s_cubic-bezier(.2,.7,.2,1)_backwards] motion-reduce:animate-none">
      <span className="auth-mesh" aria-hidden="true"><i className="m1" /><i className="m2" /><i className="m3" /></span>
      <span className="auth-dots" />
      <div className="relative z-[6] flex items-center justify-between gap-[10px] p-[12px_18px_4px]">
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

      <div className="relative z-[2] mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center px-[18px] pb-[max(14px,env(safe-area-inset-bottom))] min-[900px]:max-w-[1100px] min-[900px]:flex-row min-[900px]:items-center min-[900px]:gap-[48px] min-[900px]:justify-center">
        <div className="auth-sg-stage" aria-hidden="true">
          <span className="auth-sg-pad" />
          <span className="auth-sg-r l">
            <Robot kind="radar" size={78} glow="#E8A37F" style={{ width: 78, height: 84.5 }} />
          </span>
          <span className="auth-sg-r n">
            <Robot kind="nova" size={150} talk style={{ width: 150, height: 162.5 }} />
          </span>
          <span className="auth-sg-r r">
            <Robot kind="zippy" size={78} hover glow="#D97757" style={{ width: 78, height: 84.5 }} />
          </span>
          <p className="auth-sg-say"><b>NOVA</b>Let’s hire your first robot!</p>
        </div>

        <div className="relative z-[5] min-[900px]:flex-1 min-[900px]:max-w-[420px]">
          <span className="auth-fly nova" aria-hidden="true">
            <span className="auth-fly-swoop"><span className="auth-fly-react"><span className="auth-fly-lean"><span className="auth-fly-in">
              <i className="auth-fly-trail" /><i className="auth-fly-jet" />
              <Robot kind="nova" size={100} style={{ width: 100, height: 108.33 }} />
            </span></span></span></span>
          </span>
          <h1 className="m-[0_0_4px] text-[32px] leading-[1.04] tracking-[-.03em] font-black text-ink dark:text-[#F7F1EA]">Join the <em className="not-italic bg-[linear-gradient(100deg,var(--primary),var(--accent))] bg-clip-text text-transparent">fleet</em></h1>
          <p className="m-[0_0_16px] text-muted dark:text-[#C9BBAE] text-[13.5px] leading-[1.45] max-w-[calc(100%-96px)] min-[900px]:max-w-none">Sign up in a minute. Robots do the rest.</p>
          <form className="relative rounded-[22px] border border-solid border-line bg-[rgba(255,255,255,.82)] p-[14px_14px_16px] backdrop-blur-[14px] [box-shadow:0_24px_50px_-20px_rgba(107,79,59,.28)] dark:border-[#3A2E25] dark:bg-[rgba(36,29,23,.84)]" onSubmit={onSubmit} noValidate>
            <Field
              label="Phone number"
              prefix={
                <span className="flex-none inline-flex items-center gap-[6px] rounded-[10px] bg-secondary p-[4px_10px_4px_8px] text-[15px] font-extrabold text-accent">
                  <Flag code="ph" />+63
                </span>
              }
              state={phoneOk}
              className="rounded-[14px]! [padding:8px_13px_7px]! mb-[10px]! data-[state=ok]:border-[var(--success)]! data-[state=bad]:border-[var(--error)]!"
            >
              <Input
                variant="auth"
                id="username"
                type="tel"
                inputMode="tel"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                placeholder="9XX XXX XXXX"
                required
                value={phone}
                onChange={(e) => setPhone(normalizePhoneInput(e.target.value))}
                className="text-[16px]! [padding:3px_0_0]!"
              />
            </Field>
            <Field
              label="Password"
              right={
                <button
                  type="button"
                  className="absolute right-[10px] top-1/2 [transform:translateY(-50%)] [border:0] bg-transparent p-[8px] text-muted cursor-pointer focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px]"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.3 6.3A17.4 17.4 0 0 0 2 12s3.5 7 10 7c1.4 0 2.7-.3 3.9-.8" /></svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                  )}
                </button>
              }
              className="rounded-[14px]! [padding:8px_13px_7px]! mb-[10px]!"
            >
              <Input
                variant="auth"
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
                required
                style={{ paddingRight: 36 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-[16px]! [padding:3px_36px_0_0]!"
              />
            </Field>
            <Field
              label="Confirm password"
              className="rounded-[14px]! [padding:8px_13px_7px]! mb-[10px]!"
            >
              <Input
                variant="auth"
                id="confirm"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repeat the password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="text-[16px]! [padding:3px_0_0]!"
              />
            </Field>
            <Field
              label={<>Invitation code <span className="float-right text-muted text-[10.5px] font-semibold tracking-[.08em] uppercase">Optional</span></>}
              className="rounded-[14px]! [padding:8px_13px_7px]! mb-[10px]!"
            >
              <Input
                variant="auth"
                id="referralCode"
                placeholder="Enter the code"
                autoCapitalize="characters"
                spellCheck="false"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                className="text-[16px]! [padding:3px_0_0]!"
              />
            </Field>
            {error ? <p className="[margin:2px_0_0] rounded-[12px] bg-[var(--bad-bg)] p-[10px_12px] text-[13.5px] font-semibold text-[var(--bad-ink)]" role="alert">{error}</p> : null}
            <div className={`auth-bonus${bonus > 0 ? ' pre' : ' go'}`}>
              <span className="auth-bonus-sr">Welcome bonus: get ₱50.00 free as soon as you sign up. It unlocks when you own a robot.</span>
              <div className="auth-bonus-scene" aria-hidden="true">
                <span className="auth-bonus-rays" />
                <div className="auth-bonus-gift">
                  <span className="auth-bonus-peek">
                    <span className="auth-bonus-bot">
                      <Robot kind="sprout" size={48} glow="#C9A07E" style={{ width: 48, height: 52 }} />
                    </span>
                  </span>
                  <svg viewBox="0 0 100 90" width="100%" height="100%" aria-hidden="true">
                    <rect x="14" y="34" width="72" height="50" rx="8" fill="url(#lgbBox)" />
                    <rect x="44" y="34" width="12" height="50" fill="#F6D8A8" />
                    <rect x="10" y="24" width="80" height="16" rx="6" fill="url(#lgbLid)" />
                    <rect x="45" y="24" width="10" height="16" fill="#E6A23C" />
                    <path d="M50 24c-8-16-26-16-22-2 3 8 16 3 22 2zm0 0c8-16 26-16 22-2-3 8-16 3-22 2z" fill="#F0BE62" />
                    <defs>
                      <linearGradient id="lgbBox" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#D97757" /><stop offset="1" stopColor="#B85E40" /></linearGradient>
                      <linearGradient id="lgbLid" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#EFA98D" /><stop offset="1" stopColor="#C9633F" /></linearGradient>
                    </defs>
                  </svg>
                </div>
                <span className="auth-bonus-rest a" /><span className="auth-bonus-rest b" />
              </div>
              <div className="auth-bonus-copy" aria-hidden="true">
                <small className="auth-bonus-eye">Welcome bonus</small>
                <b className="auth-bonus-amt" style={{ backgroundPosition: '-160% 0, 0% 0%' }}><i>₱</i>{bonus}<s>.00</s></b>
                <span className="auth-bonus-cap">Unlocks when you own a robot</span>
              </div>
              <span className="auth-bonus-free" aria-hidden="true">FREE</span>
            </div>
            <Button
              type="submit"
              variant="auth"
              aria-disabled={!valid || busy}
              className={cn(
                'rounded-[18px]! aria-disabled:cursor-pointer!',
                valid || busy
                  ? 'aria-disabled:opacity-100! aria-disabled:[filter:none]!'
                  : 'aria-disabled:opacity-[.55]! aria-disabled:[filter:grayscale(.85)]!'
              )}
            >
              {busy ? 'Creating account…' : 'Create account'}
            </Button>
            <span className="auth-fly zippy" aria-hidden="true">
              <span className="auth-fly-react"><span className="auth-fly-in"><Robot kind="zippy" size={56} hover style={{ width: 56, height: 60.67 }} /></span></span>
            </span>
            <span className="auth-fly radar" aria-hidden="true">
              <span className="auth-fly-react"><span className="auth-fly-in"><Robot kind="radar" size={52} style={{ width: 52, height: 56.33 }} /></span></span>
            </span>
          </form>
          <div className="m-[18px_72px_12px] flex items-center gap-[12px] text-[12px] font-bold tracking-[.08em] uppercase text-muted before:content-[''] before:flex-1 before:h-px before:bg-[linear-gradient(90deg,transparent,#D9CEC5)] after:content-[''] after:flex-1 after:h-px after:bg-[linear-gradient(90deg,transparent,#D9CEC5)] after:[transform:scaleX(-1)]"><span>or</span></div>
          <Link className="group relative flex items-center gap-[14px] rounded-[20px] border border-solid border-transparent p-[11px_14px_11px_18px] no-underline [background:linear-gradient(rgba(255,253,251,.94),rgba(246,231,223,.94))_padding-box,linear-gradient(110deg,#D97757,#6B4F3B)_border-box] dark:[background:linear-gradient(rgba(36,29,23,.94),rgba(36,29,23,.94))_padding-box,linear-gradient(110deg,#E58A6B,#A9714F)_border-box] [box-shadow:0_12px_26px_-16px_rgba(107,79,59,.45)] [transition:transform_.15s,box-shadow_.2s] hover:[transform:translateY(-2px)] hover:[box-shadow:0_18px_30px_-14px_rgba(107,79,59,.5)] active:[transform:scale(.99)]" href="/login">
            <span className="flex-1 min-w-0 flex flex-col gap-[1px]">
              <small className="text-[12.5px] font-semibold text-muted dark:text-[#C9BBAE]">Already have an account?</small>
              <b className="text-[17px] font-extrabold bg-[linear-gradient(100deg,var(--primary),var(--accent))] bg-clip-text text-transparent">Log in</b>
            </span>
            <i aria-hidden="true" className="flex-none w-[30px] h-[30px] grid place-items-center text-primary [transition:transform_.2s] group-hover:[transform:translateX(4px)]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
            </i>
          </Link>
        </div>
      </div>
    </main>
  );
}
