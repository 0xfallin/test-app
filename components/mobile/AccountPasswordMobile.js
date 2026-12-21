'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApi, api, toast, ErrorBox } from '../ui.js';
import EmotradexLoader from '../EmotradexLoader.js';
import { passwordProblem, passwordStrength } from '../../lib/validation.js';

function EyeIcon({ on }) {
  if (on) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c5 0 8.5 4 9.5 6a14 14 0 0 1-2.6 3.4M6.5 7.6A14 14 0 0 0 2.5 12c1 2 4.5 6 9.5 6 1.4 0 2.7-.3 3.8-.8M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function PwField({ id, label, value, onChange, autoComplete, show, onToggle }) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <div className="q-acc-pw [.etx-orig_&]:[position:relative]! [.etx-orig_&_input]:[padding-right:48px]! [.etx-orig_&_button]:[position:absolute]! [.etx-orig_&_button]:[right:6px]! [.etx-orig_&_button]:[top:50%]! [.etx-orig_&_button]:[transform:translateY(-50%)]! [.etx-orig_&_button]:[width:36px]! [.etx-orig_&_button]:[height:36px]! [.etx-orig_&_button]:[border:0]! [.etx-orig_&_button]:[border-radius:10px]! [.etx-orig_&_button]:[background:transparent]! [.etx-orig_&_button]:[color:var(--dim)]! [.etx-orig_&_button]:[cursor:pointer]! [.etx-orig_&_button]:[display:grid]! [.etx-orig_&_button]:[place-items:center]! [.etx-orig_&_button:hover]:[color:var(--fg)]! [.etx-orig_&_button:hover]:[background:var(--fill-1)]!">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          <EyeIcon on={show} />
        </button>
      </div>
    </>
  );
}

export default function AccountPasswordMobile() {
  const router = useRouter();
  const sp = useSearchParams();
  const { data, loading, error, reload } = useApi('/api/account');

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [done, setDone] = useState(false);

  if (loading && !data) {
    return (
      <div className="q-dash [.etx-orig_&:before]:[background:none]! [@media_(max-width:1023.98px)]:[.etx-orig_.q-app-main_&]:[padding-top:14px]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&]:[width:100%]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&]:[margin-inline:auto]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&:not(.q-pw)]:[max-width:1240px]! [.etx-orig_&]:[max-width:none]! [.etx-orig_&]:[margin:0]! [.etx-orig_&]:[padding:0_28px_110px]! [.etx-orig_&]:[position:relative]! [.etx-orig_&:before]:[content:'']! [.etx-orig_&:before]:[position:fixed]! [.etx-orig_&:before]:[inset:0]! [.etx-orig_&:before]:[z-index:-1]! [.etx-orig_&:before]:[pointer-events:none]! [@media_(max-width:1000px)]:[.etx-orig_&]:[padding:0_16px_110px]! [@media_(min-width:1600px)]:[.etx-orig_&]:[padding:0_40px_110px]! [.etx-orig_&.q-h2]:[overflow-x:clip]! [.etx-orig_.q-h2-ill_&]:[fill:none]! [.etx-orig_.q-h2-ill_&]:[stroke:var(--ink)]! [.etx-orig_.q-h2-ill_&]:[stroke-width:1.5]! [.etx-orig_.q-h2-ill_&]:[stroke-dasharray:2_3]! [.etx-orig_.q-h2-ill_&]:[stroke-linecap:round]! [.etx-orig_.q-h2-ill_&]:[opacity:.55]! [.etx-orig_&.q-inb]:[max-width:820px]! [.etx-orig_&.q-inb]:[margin:0_auto]! [.etx-orig_&.q-tu-page]:[--tu-gold:#E6A23C]! [.etx-orig_&.q-tu-page]:[--tu-dock:300px]! [.etx-orig_&.q-tu-page]:[max-width:560px]! [.etx-orig_&.q-tu-page]:[margin:0_auto]! [.etx-orig_&.q-tu-page]:[padding:0_16px_calc(var(--tu-dock)_+_24px)]! [@media_(min-width:1024px)]:[.etx-orig_&.q-tu-page]:[padding:8px_0_60px]! [.etx-orig_&.q-tu-page.q-tu-done-page]:[padding-bottom:40px]! [.etx-orig_&.q-tm]:[overflow-x:clip]! [@media_(max-width:620px)]:[.etx-orig_&.q-me]:[padding:0_14px_130px]! [@media_(max-width:620px)]:[.etx-orig_&.q-me-sub]:[padding:0_14px_130px]! q-me-sub [.etx-orig_&]:[--me-card:#FFFFFF]! [.etx-orig_&]:[--me-row:#FAF6F2]! [.etx-orig_&]:[--me-soft:#F9F4F0]! [.etx-orig_&]:[--me-line:#F6EEE7]! [.etx-orig_&]:[--me-ink:#322016]! [.etx-orig_&]:[--me-sub:#9A6856]! [.etx-orig_&]:[--me-dim:#C29F92]! [.etx-orig_&]:[--me-sky:#DA8160]! [.etx-orig_&]:[--me-vio:#D49B7E]! [.etx-orig_&]:[--me-gold:#E6A23C]! [.etx-orig_&]:[--me-red:#F0445B]! [.etx-orig_&]:[--me-grad:linear-gradient(120deg,#DA8160,#D49B7E)]! [.etx-orig_&]:[--me-shadow:0_1px_2px_rgba(50,_32,_22,.04),0_16px_34px_-24px_rgba(140,_73,_48,.38)]! [.etx-orig_&]:[--me-spring:cubic-bezier(.34,1.56,.64,1)]! [.etx-orig_&]:[--me-out:cubic-bezier(.2,.8,.2,1)]! [.etx-orig_&]:[color:var(--me-ink)]! [.etx-orig[data-theme=dark]_&]:[--me-card:#2A1B13]! [.etx-orig[data-theme=dark]_&]:[--me-row:#352318]! [.etx-orig[data-theme=dark]_&]:[--me-soft:#422B1E]! [.etx-orig[data-theme=dark]_&]:[--me-line:#4D3425]! [.etx-orig[data-theme=dark]_&]:[--me-ink:#FAF6F2]! [.etx-orig[data-theme=dark]_&]:[--me-sub:#C7A69A]! [.etx-orig[data-theme=dark]_&]:[--me-dim:#A97765]! [.etx-orig[data-theme=dark]_&]:[--me-red:#FF6B81]! [.etx-orig[data-theme=dark]_&]:[--me-shadow:0_1px_0_rgba(255,255,255,.03)_inset,0_18px_40px_-24px_rgba(0,0,0,.8)]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_&_*]:[animation:none]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_&_*]:[transition-duration:.01ms]!">
        <EmotradexLoader label="Loading your account" />
      </div>
    );
  }
  if (error && !data) {
    return (
      <div className="q-dash [.etx-orig_&:before]:[background:none]! [@media_(max-width:1023.98px)]:[.etx-orig_.q-app-main_&]:[padding-top:14px]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&]:[width:100%]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&]:[margin-inline:auto]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&:not(.q-pw)]:[max-width:1240px]! [.etx-orig_&]:[max-width:none]! [.etx-orig_&]:[margin:0]! [.etx-orig_&]:[padding:0_28px_110px]! [.etx-orig_&]:[position:relative]! [.etx-orig_&:before]:[content:'']! [.etx-orig_&:before]:[position:fixed]! [.etx-orig_&:before]:[inset:0]! [.etx-orig_&:before]:[z-index:-1]! [.etx-orig_&:before]:[pointer-events:none]! [@media_(max-width:1000px)]:[.etx-orig_&]:[padding:0_16px_110px]! [@media_(min-width:1600px)]:[.etx-orig_&]:[padding:0_40px_110px]! [.etx-orig_&.q-h2]:[overflow-x:clip]! [.etx-orig_.q-h2-ill_&]:[fill:none]! [.etx-orig_.q-h2-ill_&]:[stroke:var(--ink)]! [.etx-orig_.q-h2-ill_&]:[stroke-width:1.5]! [.etx-orig_.q-h2-ill_&]:[stroke-dasharray:2_3]! [.etx-orig_.q-h2-ill_&]:[stroke-linecap:round]! [.etx-orig_.q-h2-ill_&]:[opacity:.55]! [.etx-orig_&.q-inb]:[max-width:820px]! [.etx-orig_&.q-inb]:[margin:0_auto]! [.etx-orig_&.q-tu-page]:[--tu-gold:#E6A23C]! [.etx-orig_&.q-tu-page]:[--tu-dock:300px]! [.etx-orig_&.q-tu-page]:[max-width:560px]! [.etx-orig_&.q-tu-page]:[margin:0_auto]! [.etx-orig_&.q-tu-page]:[padding:0_16px_calc(var(--tu-dock)_+_24px)]! [@media_(min-width:1024px)]:[.etx-orig_&.q-tu-page]:[padding:8px_0_60px]! [.etx-orig_&.q-tu-page.q-tu-done-page]:[padding-bottom:40px]! [.etx-orig_&.q-tm]:[overflow-x:clip]! [@media_(max-width:620px)]:[.etx-orig_&.q-me]:[padding:0_14px_130px]! [@media_(max-width:620px)]:[.etx-orig_&.q-me-sub]:[padding:0_14px_130px]! q-me-sub [.etx-orig_&]:[--me-card:#FFFFFF]! [.etx-orig_&]:[--me-row:#FAF6F2]! [.etx-orig_&]:[--me-soft:#F9F4F0]! [.etx-orig_&]:[--me-line:#F6EEE7]! [.etx-orig_&]:[--me-ink:#322016]! [.etx-orig_&]:[--me-sub:#9A6856]! [.etx-orig_&]:[--me-dim:#C29F92]! [.etx-orig_&]:[--me-sky:#DA8160]! [.etx-orig_&]:[--me-vio:#D49B7E]! [.etx-orig_&]:[--me-gold:#E6A23C]! [.etx-orig_&]:[--me-red:#F0445B]! [.etx-orig_&]:[--me-grad:linear-gradient(120deg,#DA8160,#D49B7E)]! [.etx-orig_&]:[--me-shadow:0_1px_2px_rgba(50,_32,_22,.04),0_16px_34px_-24px_rgba(140,_73,_48,.38)]! [.etx-orig_&]:[--me-spring:cubic-bezier(.34,1.56,.64,1)]! [.etx-orig_&]:[--me-out:cubic-bezier(.2,.8,.2,1)]! [.etx-orig_&]:[color:var(--me-ink)]! [.etx-orig[data-theme=dark]_&]:[--me-card:#2A1B13]! [.etx-orig[data-theme=dark]_&]:[--me-row:#352318]! [.etx-orig[data-theme=dark]_&]:[--me-soft:#422B1E]! [.etx-orig[data-theme=dark]_&]:[--me-line:#4D3425]! [.etx-orig[data-theme=dark]_&]:[--me-ink:#FAF6F2]! [.etx-orig[data-theme=dark]_&]:[--me-sub:#C7A69A]! [.etx-orig[data-theme=dark]_&]:[--me-dim:#A97765]! [.etx-orig[data-theme=dark]_&]:[--me-red:#FF6B81]! [.etx-orig[data-theme=dark]_&]:[--me-shadow:0_1px_0_rgba(255,255,255,.03)_inset,0_18px_40px_-24px_rgba(0,0,0,.8)]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_&_*]:[animation:none]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_&_*]:[transition-duration:.01ms]!">
        <ErrorBox message={error} onRetry={reload} />
      </div>
    );
  }

  const forced = sp.get('force') === '1' || !!data?.user?.must_change_password;
  const role = data?.user?.role || 'member';
  const dest = role === 'admin' || role === 'csr' ? '/admin' : '/app';

  const strength = passwordStrength(next);
  const problem = next ? passwordProblem(next) : '';
  const rules = [
    { ok: next.length >= 6, text: 'At least 6 characters' },
    { ok: /[A-Za-z]/.test(next) && /\d/.test(next), text: 'Mix of letters and numbers' },
    { ok: next.length >= 10 || /[^A-Za-z0-9]/.test(next), text: 'Bonus strength: 10+ characters or a symbol' },
    { ok: !problem && next.length > 0, text: 'Not a common or easily guessed password' },
  ];
  const barsOn = strength.score;

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setFormError('');
    setDone(false);
    if (!current) { setFormError('Enter your current password.'); return; }
    if (!next) { setFormError('Enter a new password.'); return; }
    const p = passwordProblem(next);
    if (p) { setFormError(p); return; }
    if (next !== confirm) { setFormError("The two passwords don't match."); return; }
    if (next === current) { setFormError('Choose a password different from your current one.'); return; }
    setBusy(true);
    try {
      await api('/api/account/password', {
        method: 'POST',
        body: { current_password: current, new_password: next, confirm_password: confirm },
      });
      setCurrent('');
      setNext('');
      setConfirm('');
      if (forced) {
        toast('Password updated. Welcome back!');
        router.replace(dest);
        router.refresh();
        return;
      }
      setDone(true);
      toast('Password updated');
      router.refresh();
    } catch (err) {
      setFormError(err.message || 'Could not update your password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="q-dash [.etx-orig_&:before]:[background:none]! [@media_(max-width:1023.98px)]:[.etx-orig_.q-app-main_&]:[padding-top:14px]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&]:[width:100%]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&]:[margin-inline:auto]! [@media_(min-width:1024px)]:[.etx-orig_.q-app-main>&:not(.q-pw)]:[max-width:1240px]! [.etx-orig_&]:[max-width:none]! [.etx-orig_&]:[margin:0]! [.etx-orig_&]:[padding:0_28px_110px]! [.etx-orig_&]:[position:relative]! [.etx-orig_&:before]:[content:'']! [.etx-orig_&:before]:[position:fixed]! [.etx-orig_&:before]:[inset:0]! [.etx-orig_&:before]:[z-index:-1]! [.etx-orig_&:before]:[pointer-events:none]! [@media_(max-width:1000px)]:[.etx-orig_&]:[padding:0_16px_110px]! [@media_(min-width:1600px)]:[.etx-orig_&]:[padding:0_40px_110px]! [.etx-orig_&.q-h2]:[overflow-x:clip]! [.etx-orig_.q-h2-ill_&]:[fill:none]! [.etx-orig_.q-h2-ill_&]:[stroke:var(--ink)]! [.etx-orig_.q-h2-ill_&]:[stroke-width:1.5]! [.etx-orig_.q-h2-ill_&]:[stroke-dasharray:2_3]! [.etx-orig_.q-h2-ill_&]:[stroke-linecap:round]! [.etx-orig_.q-h2-ill_&]:[opacity:.55]! [.etx-orig_&.q-inb]:[max-width:820px]! [.etx-orig_&.q-inb]:[margin:0_auto]! [.etx-orig_&.q-tu-page]:[--tu-gold:#E6A23C]! [.etx-orig_&.q-tu-page]:[--tu-dock:300px]! [.etx-orig_&.q-tu-page]:[max-width:560px]! [.etx-orig_&.q-tu-page]:[margin:0_auto]! [.etx-orig_&.q-tu-page]:[padding:0_16px_calc(var(--tu-dock)_+_24px)]! [@media_(min-width:1024px)]:[.etx-orig_&.q-tu-page]:[padding:8px_0_60px]! [.etx-orig_&.q-tu-page.q-tu-done-page]:[padding-bottom:40px]! [.etx-orig_&.q-tm]:[overflow-x:clip]! [@media_(max-width:620px)]:[.etx-orig_&.q-me]:[padding:0_14px_130px]! [@media_(max-width:620px)]:[.etx-orig_&.q-me-sub]:[padding:0_14px_130px]! q-me-sub [.etx-orig_&]:[--me-card:#FFFFFF]! [.etx-orig_&]:[--me-row:#FAF6F2]! [.etx-orig_&]:[--me-soft:#F9F4F0]! [.etx-orig_&]:[--me-line:#F6EEE7]! [.etx-orig_&]:[--me-ink:#322016]! [.etx-orig_&]:[--me-sub:#9A6856]! [.etx-orig_&]:[--me-dim:#C29F92]! [.etx-orig_&]:[--me-sky:#DA8160]! [.etx-orig_&]:[--me-vio:#D49B7E]! [.etx-orig_&]:[--me-gold:#E6A23C]! [.etx-orig_&]:[--me-red:#F0445B]! [.etx-orig_&]:[--me-grad:linear-gradient(120deg,#DA8160,#D49B7E)]! [.etx-orig_&]:[--me-shadow:0_1px_2px_rgba(50,_32,_22,.04),0_16px_34px_-24px_rgba(140,_73,_48,.38)]! [.etx-orig_&]:[--me-spring:cubic-bezier(.34,1.56,.64,1)]! [.etx-orig_&]:[--me-out:cubic-bezier(.2,.8,.2,1)]! [.etx-orig_&]:[color:var(--me-ink)]! [.etx-orig[data-theme=dark]_&]:[--me-card:#2A1B13]! [.etx-orig[data-theme=dark]_&]:[--me-row:#352318]! [.etx-orig[data-theme=dark]_&]:[--me-soft:#422B1E]! [.etx-orig[data-theme=dark]_&]:[--me-line:#4D3425]! [.etx-orig[data-theme=dark]_&]:[--me-ink:#FAF6F2]! [.etx-orig[data-theme=dark]_&]:[--me-sub:#C7A69A]! [.etx-orig[data-theme=dark]_&]:[--me-dim:#A97765]! [.etx-orig[data-theme=dark]_&]:[--me-red:#FF6B81]! [.etx-orig[data-theme=dark]_&]:[--me-shadow:0_1px_0_rgba(255,255,255,.03)_inset,0_18px_40px_-24px_rgba(0,0,0,.8)]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_&_*]:[animation:none]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_&_*]:[transition-duration:.01ms]!">
      <header className="q-me-sub-head [.etx-orig_&]:[display:flex]! [.etx-orig_&]:[align-items:flex-start]! [.etx-orig_&]:[gap:12px]! [.etx-orig_&]:[padding:18px_0_14px]! [.etx-orig_&]:[max-width:760px]! [.etx-orig_&_h1]:[margin:0]! [.etx-orig_&_h1]:[font-size:22px]! [.etx-orig_&_h1]:[font-weight:800]! [.etx-orig_&_h1]:[letter-spacing:-.02em]! [.etx-orig_&_h1]:[line-height:1.15]! [.etx-orig_&_h1]:[color:var(--me-ink)]! [.etx-orig_&_p]:[margin:3px_0_0]! [.etx-orig_&_p]:[font-size:12.5px]! [.etx-orig_&_p]:[line-height:1.45]! [.etx-orig_&_p]:[color:var(--me-sub)]! [.etx-orig_&_p]:[max-width:52ch]!">
        <button
          type="button"
          className="q-me-sub-back [.etx-orig_&]:[flex:none]! [.etx-orig_&]:[width:40px]! [.etx-orig_&]:[height:40px]! [.etx-orig_&]:[border-radius:14px]! [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[place-items:center]! [.etx-orig_&]:[border:1px_solid_var(--me-line)]! [.etx-orig_&]:[background:var(--me-card)]! [.etx-orig_&]:[color:var(--me-ink)]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[box-shadow:var(--me-shadow)]! [.etx-orig_&]:[transition:transform_.3s_var(--me-spring)]! [.etx-orig_&:active]:[transform:scale(.9)]! [.etx-orig_&:focus-visible]:[outline:3px_solid_color-mix(in_srgb,var(--me-vio)_55%,transparent)]! [.etx-orig_&:focus-visible]:[outline-offset:2px]!"
          aria-label="Back to Me"
          onClick={() => router.push('/app/account')}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <div>
          <h1>Change password</h1>
          <p>Pick a password only you know. You will use it every time you sign in.</p>
        </div>
      </header>

      <div className="q-acc [.etx-orig_&]:[--lime:#E39F86]! [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[gap:18px]! [.etx-orig_&]:[padding:8px_0_80px]! q-me-sub-body [.etx-orig_&]:[max-width:760px]! [.etx-orig_&]:[padding-top:0]! [.etx-orig_&]:[animation:me-in_.5s_var(--me-out)_both]!">
        {forced ? (
          <p className="q-acc-force [.etx-orig_&]:[margin:0]! [.etx-orig_&]:[padding:14px_16px]! [.etx-orig_&]:[border-radius:14px]! [.etx-orig_&]:[background:var(--warn-bg)]! [.etx-orig_&]:[border:1px_solid_var(--warn-line)]! [.etx-orig_&]:[color:var(--warn-ink)]! [.etx-orig_&]:[font-size:14.5px]! [.etx-orig_&]:[line-height:1.55]!" role="alert">
            <b>Choose your own password.</b> You signed in with a temporary password. Enter it below as your current password, then pick a new one only you know.
          </p>
        ) : null}

        <section className="q-acc-card [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[gap:14px]! [.etx-orig_&]:[padding:24px]! [.etx-orig_&]:[border-radius:24px]! [.etx-orig_&]:[background:var(--surface)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[min-width:0]! [@media_(max-width:620px)]:[.etx-orig_&]:[padding:20px]! [@media_(max-width:620px)]:[.etx-orig_&]:[border-radius:22px]!" aria-labelledby="pw">
          <div className="q-acc-h [.etx-orig_&]:[display:flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:space-between]! [.etx-orig_&]:[gap:12px]! [.etx-orig_&_h2]:[font-size:19px]! [.etx-orig_&_h2]:[font-weight:700]! [.etx-orig_&_h2]:[letter-spacing:-.01em]! [.etx-orig_.q-acc-prefs_&]:[grid-column:1/-1]!">
            <h2 id="pw">New password</h2>
          </div>
          <form className="q-acc-form [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[gap:10px]! [.etx-orig_&_label]:[font-family:var(--font-mono),monospace]! [.etx-orig_&_label]:[font-size:10.5px]! [.etx-orig_&_label]:[letter-spacing:.14em]! [.etx-orig_&_label]:[text-transform:uppercase]! [.etx-orig_&_label]:[color:var(--dim)]! [.etx-orig_&_input]:[width:100%]! [.etx-orig_&_input]:[min-width:0]! [.etx-orig_&_input]:[padding:13px_14px]! [.etx-orig_&_input]:[border-radius:12px]! [.etx-orig_&_input]:[border:1px_solid_var(--line)]! [.etx-orig_&_input]:[background:var(--surface)]! [.etx-orig_&_input]:[font-size:15.5px]! [.etx-orig_&_input]:[color:var(--fg)]! [.etx-orig_&_input]:[outline:none]! [.etx-orig_&_input:focus]:[border-color:var(--accent)]! [.etx-orig_&_input:focus]:[box-shadow:0_0_0_4px_color-mix(in_srgb,var(--lime)_45%,transparent)]!" onSubmit={submit} noValidate>
            <PwField
              id="cur"
              label={forced ? 'Temporary password (from the email)' : 'Current password'}
              value={current}
              onChange={setCurrent}
              autoComplete="current-password"
              show={show.current}
              onToggle={() => setShow((s) => ({ ...s, current: !s.current }))}
            />

            <PwField
              id="np"
              label="New password (at least 6 characters)"
              value={next}
              onChange={(v) => { setNext(v); setFormError(''); setDone(false); }}
              autoComplete="new-password"
              show={show.next}
              onToggle={() => setShow((s) => ({ ...s, next: !s.next }))}
            />

            <div className={`q-acc-meter [.etx-orig_&]:[display:flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[gap:12px]! [.etx-orig_&]:[font-size:12.5px]! [.etx-orig_&]:[color:var(--muted)]! [.etx-orig_&]:[min-height:22px]! [.etx-orig_&_span]:[display:flex]! [.etx-orig_&_span]:[gap:4px]! [.etx-orig_&_span]:[flex:none]! [.etx-orig_&_i]:[width:30px]! [.etx-orig_&_i]:[height:6px]! [.etx-orig_&_i]:[border-radius:4px]! [.etx-orig_&_i]:[background:var(--fill-2)]! [.etx-orig_&_i]:[transition:background_.2s]! [.etx-orig_&_em]:[font-style:normal]! [.etx-orig_&.q-s1_i.q-on]:[background:var(--down)]! [.etx-orig_&.q-s2_i.q-on]:[background:var(--down)]! [.etx-orig_&.q-s3_i.q-on]:[background:var(--warn)]! [.etx-orig_&.q-s4_i.q-on]:[background:#8FD14F]! [.etx-orig_&.q-s5_i.q-on]:[background:var(--up)]! [.etx-orig_&.q-s1_em]:[color:var(--down)]! [.etx-orig_&.q-s2_em]:[color:var(--down)]! [.etx-orig_&.q-s5_em]:[color:var(--up)]! [.etx-orig_&.q-s5_em]:[font-weight:600]! q-s${barsOn}`} aria-live="polite">
              <span>
                {[1, 2, 3, 4, 5].map((bar) => (
                  <i key={bar} className={bar <= barsOn ? 'q-on' : ''} />
                ))}
              </span>
              <em>
                {barsOn
                  ? strength.label
                  : 'Use 12 or more characters with a mix of letters, numbers and symbols'}
              </em>
            </div>

            <div className="q-hint [.etx-orig_&]:[font-size:12px]! [.etx-orig_&]:[color:var(--dim)]!" aria-live="polite">
              {rules.map((r) => (
                <span
                  key={r.text}
                  style={{
                    display: 'inline-block',
                    marginRight: 10,
                    color: r.ok ? 'var(--up)' : undefined,
                  }}
                >
                  {r.ok ? '✓' : '·'} {r.text}
                </span>
              ))}
            </div>

            <PwField
              id="cp"
              label="Confirm new password"
              value={confirm}
              onChange={(v) => { setConfirm(v); setFormError(''); }}
              autoComplete="new-password"
              show={show.confirm}
              onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
            />

            {formError ? (
              <p className="q-acc-note [.etx-orig_&]:[margin:0]! [.etx-orig_&]:[padding:10px_13px]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&]:[font-size:14px]! [.etx-orig_&.q-ok]:[background:var(--ok-bg)]! [.etx-orig_&.q-ok]:[color:var(--ok-ink)]! [.etx-orig_&.q-ok]:[border:1px_solid_var(--ok-line)]! [.etx-orig_&.q-err]:[background:var(--bad-bg)]! [.etx-orig_&.q-err]:[color:var(--bad-ink)]! [.etx-orig_&.q-err]:[border:1px_solid_var(--bad-line)]! q-err [.etx-orig_&]:[color:var(--down)]!" role="status">{formError}</p>
            ) : null}
            {done ? (
              <p className="q-acc-note [.etx-orig_&]:[margin:0]! [.etx-orig_&]:[padding:10px_13px]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&]:[font-size:14px]! [.etx-orig_&.q-ok]:[background:var(--ok-bg)]! [.etx-orig_&.q-ok]:[color:var(--ok-ink)]! [.etx-orig_&.q-ok]:[border:1px_solid_var(--ok-line)]! [.etx-orig_&.q-err]:[background:var(--bad-bg)]! [.etx-orig_&.q-err]:[color:var(--bad-ink)]! [.etx-orig_&.q-err]:[border:1px_solid_var(--bad-line)]! q-ok" role="status">Password updated.</p>
            ) : null}

            <button className="q-btn [.etx-orig_&]:[display:inline-flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:center]! [.etx-orig_&]:[gap:8px]! [.etx-orig_&]:[padding:10px_16px]! [.etx-orig_&]:[font-weight:500]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[transition:background_.15s]! [.etx-orig_&.q-danger]:[color:var(--down)]! [.etx-orig_&.q-danger]:[border-color:rgba(248,113,113,.4)]! [.etx-orig_&.q-danger]:[background:rgba(248,113,113,.06)]! [.etx-orig_&.q-sm]:[padding:5px_10px]! [.etx-orig_&.q-sm]:[font-size:12.5px]! [.etx-orig_&.q-sm]:[border-radius:8px]! [.etx-orig_&.q-full]:[width:100%]! [.etx-orig_&:disabled]:[opacity:.45]! [.etx-orig_&:disabled]:[cursor:not-allowed]! [.etx-orig_&.q-primary]:[border-color:transparent]! [.etx-orig_&.q-glow]:[box-shadow:none]! [.etx-orig_&]:[background:rgba(var(--s0-rgb),.8)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[color:var(--fg)]! [.etx-orig_&]:[-webkit-backdrop-filter:blur(8px)]! [.etx-orig_&]:[backdrop-filter:blur(8px)]! [.etx-orig_&:hover]:[background:var(--surface)]! [.etx-orig_&:hover]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[border-radius:999px]! [.etx-orig_&.q-glow:after]:[display:none]! [.etx-orig_&.q-primary]:[border-radius:999px]! [.etx-orig[data-theme=dark]_.q-pearl_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.7)]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&.q-primary]:[color:var(--on-lime)]! [.etx-orig_&.q-primary]:[background:var(--grad)]! [.etx-orig_&.q-primary]:[border:0]! [.etx-orig_&.q-primary]:[-webkit-clip-path:none]! [.etx-orig_&.q-primary]:[clip-path:none]! [.etx-orig_&.q-primary]:[font-weight:650]! [.etx-orig_&.q-primary]:[filter:none]! [.etx-orig_&.q-primary]:[box-shadow:0_8px_28px_-8px_rgba(var(--acc-rgb),.65),0_0_0_1px_rgba(255,255,255,.12)_inset]! [.etx-orig_&.q-primary]:[transition:transform_.15s,box-shadow_.2s]! [.etx-orig_&.q-primary:hover]:[background:var(--grad)]! [.etx-orig_&.q-primary:hover]:[transform:translateY(-1px)]! [.etx-orig_&.q-primary:hover]:[box-shadow:0_12px_36px_-8px_rgba(var(--acc-rgb),.9),0_0_0_1px_rgba(255,255,255,.2)_inset]! [.etx-orig_&.q-primary:hover]:[filter:brightness(1.08)]! [.etx-orig_&.q-ghost]:[border-color:var(--line-2)]! [.etx-orig_&.q-ghost]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary)]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary):hover]:[border-color:var(--accent)]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[color:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[box-shadow:0_8px_20px_-8px_rgba(221,_140,_110,.55)]! [.etx-orig:not([data-theme=dark])_&:not(.q-primary)]:[background:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [.etx-orig:not([data-theme=dark])_&.q-primary:hover]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [@media_(max-width:1023.98px)]:[.etx-orig_.q-an_.q-an-top_&]:[display:none]! [.etx-orig_.q-an-top_&]:[white-space:nowrap]! [.etx-orig_.q-an-top_&]:[flex:none]! [.etx-orig_.q-an-top_&]:[padding:7px_12px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[padding:6px_10px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[font-size:12px]! [.etx-orig_.q-acc-pref.q-out_&]:[color:var(--down)]! [.etx-orig_.q-acc-pref.q-out_&]:[border-color:color-mix(in_srgb,var(--down)_40%,var(--line))]! q-primary" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Change password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
