'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { useApi, api, toast, ErrorBox } from '../ui.js';
import EmotradexLoader from '../EmotradexLoader.js';
import { ROBOT_META } from '../../lib/catalog.js';
import { MSVG } from './msvgs.js';

const AVATARS = Object.keys(ROBOT_META);
const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });

function memberSince(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-PH', { month: 'long', year: 'numeric', timeZone: 'Asia/Manila' });
  } catch {
    return '';
  }
}

export default function AccountProfileMobile() {
  const router = useRouter();
  const { data, loading, error, reload, setData } = useApi('/api/account');

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('nova');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pick, setPick] = useState('nova');
  const [savingPref, setSavingPref] = useState(null);
  const [theme, setTheme] = useState('light');
  const [themeMode, setThemeMode] = useState('system');

  const user = data?.user;

  useEffect(() => {
    if (user && !ready) {
      setName(user.full_name || '');
      setAvatar(ROBOT_META[user.avatar_key] ? user.avatar_key : 'nova');
      setReady(true);
    }
  }, [user, ready]);

  useEffect(() => {
    if (!user) return;
    const serverTheme = user.theme === 'dark' ? 'dark' : 'light';
    let stored = null;
    try { stored = localStorage.getItem('bota-theme'); } catch {}
    const mode = stored === 'dark' || stored === 'light' ? stored : 'system';
    const applied = mode === 'system' ? serverTheme : stored;
    setThemeMode(mode);
    setTheme(applied);
    try {
      document.documentElement.dataset.theme = applied;
      if (mode === 'system') localStorage.removeItem('bota-theme');
      else localStorage.setItem('bota-theme', applied);
    } catch {}
    window.dispatchEvent(new CustomEvent('etx:theme', { detail: { theme: applied } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.theme]);

  useEffect(() => {
    if (!pickerOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setPickerOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pickerOpen]);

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
  if (!data || !user) return null;

  const meta = ROBOT_META[avatar] || ROBOT_META.nova;
  const savedAvatar = ROBOT_META[user.avatar_key] ? user.avatar_key : 'nova';
  const dirty = name.trim() !== (user.full_name || '').trim() || avatar !== savedAvatar;
  const displayName = name.trim() || 'Your name';
  const since = memberSince(user.created_at);

  function openPicker() {
    setPick(avatar);
    setPickerOpen(true);
  }

  function confirmPick() {
    if (!pick) return;
    setAvatar(pick);
    setFormError('');
    setPickerOpen(false);
  }

  function reset() {
    setName(user.full_name || '');
    setAvatar(savedAvatar);
    setFormError('');
  }

  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    const clean = name.trim().replace(/\s+/g, ' ');
    if (clean.length === 1) {
      setFormError('Enter your full name (at least 2 characters).');
      return;
    }
    setSaving(true);
    try {
      const res = await api('/api/account', {
        method: 'PATCH',
        body: { action: 'profile', full_name: clean, avatar_key: avatar },
      });
      setData((prev) => ({
        ...prev,
        ...res,
        user: res.user,
        security: res.security || prev?.security,
        settings: res.settings || prev?.settings,
      }));
      setName(clean);
      if (res.user?.avatar_key && ROBOT_META[res.user.avatar_key]) setAvatar(res.user.avatar_key);
      toast('Profile updated');
      router.refresh();
    } catch (err) {
      setFormError(err.message || 'Could not update your profile.');
    } finally {
      setSaving(false);
    }
  }

  async function savePref(patch, mode = themeMode) {
    if (savingPref) return;
    setSavingPref(patch.theme ? 'theme' : 'pref');
    try {
      const res = await api('/api/account', {
        method: 'PATCH',
        body: { action: 'preferences', language: 'en', theme, ...patch },
      });
      setData((prev) => ({
        ...prev,
        ...res,
        user: res.user || prev?.user,
        security: res.security || prev?.security,
        settings: res.settings || prev?.settings,
      }));
      const nextTheme = patch.theme ?? theme;
      const nextMode = mode || themeMode;
      setTheme(nextTheme);
      setThemeMode(nextMode);
      try {
        document.documentElement.dataset.theme = nextTheme;
        if (nextMode === 'system') localStorage.removeItem('bota-theme');
        else localStorage.setItem('bota-theme', nextTheme);
      } catch {}
      window.dispatchEvent(new CustomEvent('etx:theme', { detail: { theme: nextTheme } }));
      toast(nextMode === 'system' ? 'Theme set to auto' : `Theme set to ${nextTheme}`);
    } catch (err) {
      toast(err.message || 'Could not save preference.', 'error');
    } finally {
      setSavingPref(null);
    }
  }

  function chooseTheme(mode) {
    if (savingPref || themeMode === mode) return;
    if (mode === 'system') {
      let resolved = 'light';
      try { resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch {}
      savePref({ theme: resolved }, 'system');
      return;
    }
    savePref({ theme: mode }, mode);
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
          <h1>Edit profile</h1>
          <p>Your picture and theme.</p>
        </div>
      </header>

      <div className="q-acc [.etx-orig_&]:[--lime:#E39F86]! [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[gap:18px]! [.etx-orig_&]:[padding:8px_0_80px]! q-me-sub-body [.etx-orig_&]:[max-width:760px]! [.etx-orig_&]:[padding-top:0]! [.etx-orig_&]:[animation:me-in_.5s_var(--me-out)_both]!">
        <section className="q-acc-hero [.etx-orig_&]:[justify-content:space-between]! [.etx-orig_&]:[gap:24px_32px]! [.etx-orig_&]:[flex-wrap:wrap]! [.etx-orig_&]:[padding:28px_30px]! [.etx-orig_&]:[border-radius:28px]! [.etx-orig_&]:[border:1px_solid_color-mix(in_srgb,var(--lime)_45%,var(--line))]! [.etx-orig_&]:[background:radial-gradient(70%_150%_at_0_0,color-mix(in_srgb,var(--lime)_22%,transparent),transparent_62%),radial-gradient(60%_140%_at_100%_100%,color-mix(in_srgb,#D49B7E_14%,transparent),transparent_60%),var(--surface)]! [.etx-orig_&]:[display:flex]! [.etx-orig_&]:[align-items:center]! [@media_(max-width:620px)]:[.etx-orig_&]:[padding:22px_20px]! [@media_(max-width:620px)]:[.etx-orig_&]:[border-radius:24px]!">
          <div className="q-acc-id [.etx-orig_&]:[display:flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[gap:20px]! [.etx-orig_&]:[min-width:0]! [.etx-orig_&_h1]:[font-size:clamp(26px,3.4vw,38px)]! [.etx-orig_&_h1]:[font-weight:700]! [.etx-orig_&_h1]:[letter-spacing:-.03em]! [.etx-orig_&_h1]:[margin:3px_0_4px]! [.etx-orig_&_h1]:[overflow-wrap:anywhere]! [.etx-orig_&_p]:[margin:0]! [.etx-orig_&_p]:[color:var(--muted)]! [.etx-orig_&_p]:[font-size:14px]! [.etx-orig_&>div]:[display:grid]! [.etx-orig_&>div]:[justify-items:start]!">
            <button
              type="button"
              className="q-acc-avbtn [.etx-orig_&]:[position:relative]! [.etx-orig_&]:[flex:none]! [.etx-orig_&]:[border:0]! [.etx-orig_&]:[padding:0]! [.etx-orig_&]:[background:none]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[border-radius:50%]! [.etx-orig_&]:[line-height:0]! [.etx-orig_&_i]:[position:absolute]! [.etx-orig_&_i]:[right:-2px]! [.etx-orig_&_i]:[bottom:2px]! [.etx-orig_&_i]:[width:30px]! [.etx-orig_&_i]:[height:30px]! [.etx-orig_&_i]:[border-radius:50%]! [.etx-orig_&_i]:[display:grid]! [.etx-orig_&_i]:[place-items:center]! [.etx-orig_&_i]:[background:var(--lime)]! [.etx-orig_&_i]:[color:var(--on-lime)]! [.etx-orig_&_i]:[box-shadow:0_0_0_3px_var(--surface)]!"
              onClick={openPicker}
              aria-label="Change avatar"
            >
              <span
                className="q-avt [.etx-orig_&]:[display:block]! [.etx-orig_&]:[flex:none]! [.etx-orig_&]:[border-radius:50%]! [.etx-orig_&]:[object-fit:cover]! [.etx-orig_.q-an-user-av_&]:[width:38px]! [.etx-orig_.q-an-user-av_&]:[height:38px]! [.etx-orig_.q-avp-opt_&]:[width:100%]! [.etx-orig_.q-avp-opt_&]:[max-width:76px]! [.etx-orig_.q-avp-opt_&]:[height:auto]! [.etx-orig_.q-avp-opt_&]:[aspect-ratio:1]! [.etx-orig_.q-avp-opt_&]:[border-radius:50%]! [.etx-orig_.q-avp-opt_&]:[box-shadow:0_0_0_0_transparent]! [.etx-orig_.q-avp-opt_&]:[transition:box-shadow_.15s,transform_.2s]! [.etx-orig_.q-avp-opt:hover_&]:[transform:translateY(-2px)_scale(1.04)]! [.etx-orig_.q-avp-opt.q-on_&]:[box-shadow:0_0_0_3px_var(--surface),0_0_0_6px_var(--lime)]! [.etx-orig_.q-me-lic-av_&]:[width:50px]! [.etx-orig_.q-me-lic-av_&]:[height:50px]! [.etx-orig_.q-me-lic-av_&]:[border-radius:50%]! [.etx-orig_.q-me-lic-av_&]:[display:block]! [.etx-orig_.q-me-lic-av_&]:[background:#4A3021]! q-avt-rb [.etx-orig_&]:[position:relative]! [.etx-orig_&]:[overflow:hidden]! [.etx-orig_&]:[isolation:isolate]! [.etx-orig_&]:[aspect-ratio:1]! [.etx-orig_&]:[line-height:0]! [.etx-orig_&]:[background:radial-gradient(120%_90%_at_30%_15%,color-mix(in_srgb,var(--av-a)_55%,#fff)_0,var(--av-a)_45%,var(--av-b)_100%)]! [.etx-orig_&.q-avt-night]:[background:radial-gradient(90%_80%_at_50%_35%,color-mix(in_srgb,var(--av-a)_38%,#3E281C)_0,#312016_60%,#1F140E_100%)]! [.etx-orig_&.q-avt-night]:[box-shadow:inset_0_0_0_2px_color-mix(in_srgb,var(--av-a)_70%,transparent)]! q-avt-night q-acc-av [.etx-orig_.q-acc-avbtn_&]:[box-shadow:0_0_0_4px_var(--surface),0_0_0_6px_color-mix(in_srgb,var(--lime)_80%,transparent),0_18px_32px_-14px_rgba(120,170,0,.7)]! [.etx-orig_.q-acc-avbtn_&]:[animation:acc-bob_4.6s_ease-in-out_infinite]! [.etx-orig_.q-acc-avbtn_&]:[transition:transform_.2s]! [.etx-orig_.q-acc-avbtn:hover_&]:[transform:scale(1.05)_rotate(-2deg)]! [.etx-orig_.q-acc-avbtn:hover_&]:[animation-play-state:paused]! [@media_(max-width:620px)]:[.etx-orig_.q-acc-avbtn_&]:[width:72px]! [@media_(max-width:620px)]:[.etx-orig_.q-acc-avbtn_&]:[height:72px]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_.q-acc-avbtn_&]:[animation:none]!"
                role="img"
                aria-label={`${meta.name} · Night`}
                style={{ width: 92, height: 92, '--av-a': meta.a, '--av-b': meta.b }}
              >
                <span className="q-avt-rb-in [.etx-orig_&]:[position:absolute]! [.etx-orig_&]:[left:-12.5%]! [.etx-orig_&]:[top:-5%]! [.etx-orig_&]:[width:125%]! [.etx-orig_&]:[pointer-events:none]! [.etx-orig_&_*]:[animation:none]!">
                  <Robot kind={avatar} size={115} glow={meta.glow} />
                </span>
              </span>
              <i aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                </svg>
              </i>
            </button>
            <div>
              <span className="q-acc-eye [.etx-orig_&]:[font-family:var(--font-mono),monospace]! [.etx-orig_&]:[font-size:10.5px]! [.etx-orig_&]:[letter-spacing:.14em]! [.etx-orig_&]:[text-transform:uppercase]! [.etx-orig_&]:[color:var(--dim)]!">Account</span>
              <h1>{displayName}</h1>
              <p>@{user.username}{since ? ` · member since ${since}` : ''}</p>
              <button type="button" className="q-acc-avlink [.etx-orig_&]:[align-self:start]! [.etx-orig_&]:[margin-top:4px]! [.etx-orig_&]:[padding:0]! [.etx-orig_&]:[border:0]! [.etx-orig_&]:[background:none]! [.etx-orig_&]:[color:var(--accent)]! [.etx-orig_&]:[font-weight:600]! [.etx-orig_&]:[font-size:13px]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[text-decoration:underline]! [.etx-orig_&]:[text-underline-offset:3px]!" onClick={openPicker}>Change avatar</button>
            </div>
          </div>
        </section>

        <section className="q-acc-card [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[padding:24px]! [.etx-orig_&]:[border-radius:24px]! [.etx-orig_&]:[background:var(--surface)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[min-width:0]! [@media_(max-width:620px)]:[.etx-orig_&]:[padding:20px]! [@media_(max-width:620px)]:[.etx-orig_&]:[border-radius:22px]! q-acc-prefs [.etx-orig_&]:[grid-column:1/-1]! [.etx-orig_&]:[grid-template-columns:repeat(3,minmax(0,1fr))]! [.etx-orig_&]:[gap:14px_28px]! [@media_(max-width:1000px)]:[.etx-orig_&]:[grid-template-columns:1fr]! [@media_(min-width:1500px)]:[.etx-orig_&]:[grid-column:auto]! [@media_(min-width:1500px)]:[.etx-orig_&]:[grid-template-columns:1fr]! [@media_(min-width:1500px)]:[.etx-orig_&]:[align-content:start]!" aria-labelledby="pf">
          <div className="q-acc-h [.etx-orig_&]:[display:flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:space-between]! [.etx-orig_&]:[gap:12px]! [.etx-orig_&_h2]:[font-size:19px]! [.etx-orig_&_h2]:[font-weight:700]! [.etx-orig_&_h2]:[letter-spacing:-.01em]! [.etx-orig_.q-acc-prefs_&]:[grid-column:1/-1]!">
            <h2 id="pf">Preferences</h2>
          </div>
          <div className="q-acc-pref [.etx-orig_&]:[display:flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:space-between]! [.etx-orig_&]:[gap:14px]! [.etx-orig_&]:[padding:16px_18px]! [.etx-orig_&]:[border-radius:18px]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[background:var(--surface-2)]! [.etx-orig_&]:[flex-wrap:wrap]! [.etx-orig_&>div:first-child]:[display:grid]! [.etx-orig_&>div:first-child]:[gap:2px]! [.etx-orig_&>div:first-child]:[min-width:0]! [.etx-orig_&_b]:[font-size:14.5px]! [.etx-orig_&_small]:[font-size:12px]! [.etx-orig_&_small]:[color:var(--dim)]! [@media_(min-width:1500px)]:[.etx-orig_&]:[flex-wrap:nowrap]!">
            <div>
              <b>Theme</b>
              <small>Light, dark, or follow your device</small>
            </div>
            <div className="q-seg-tg [.etx-orig_&]:[display:inline-flex]! [.etx-orig_&]:[padding:3px]! [.etx-orig_&]:[gap:2px]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[background:var(--surface-2)]! [.etx-orig_&_button]:[border:0]! [.etx-orig_&_button]:[background:transparent]! [.etx-orig_&_button]:[color:var(--muted)]! [.etx-orig_&_button]:[font-size:13px]! [.etx-orig_&_button]:[font-weight:600]! [.etx-orig_&_button]:[padding:7px_14px]! [.etx-orig_&_button]:[border-radius:9px]! [.etx-orig_&_button]:[cursor:pointer]! [.etx-orig_&_button]:[transition:background_.15s,color_.15s]! [.etx-orig_&_button:hover]:[color:var(--fg)]! [.etx-orig_&_button.q-on]:[background:var(--surface)]! [.etx-orig_&_button.q-on]:[color:var(--fg)]! [.etx-orig_&_button.q-on]:[box-shadow:0_0_0_1.5px_var(--lime,#E39F86),0_4px_12px_-6px_rgba(48,_31,_22,.35)]!" role="group" aria-label="Theme">
              {[['light', 'Light'], ['dark', 'Dark'], ['system', 'Auto']].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={themeMode === key ? 'q-on' : ''}
                  aria-pressed={themeMode === key}
                  disabled={!!savingPref}
                  onClick={() => chooseTheme(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="q-acc-card [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[gap:14px]! [.etx-orig_&]:[padding:24px]! [.etx-orig_&]:[border-radius:24px]! [.etx-orig_&]:[background:var(--surface)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[min-width:0]! [@media_(max-width:620px)]:[.etx-orig_&]:[padding:20px]! [@media_(max-width:620px)]:[.etx-orig_&]:[border-radius:22px]!" aria-labelledby="pd">
          <div className="q-acc-h [.etx-orig_&]:[display:flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:space-between]! [.etx-orig_&]:[gap:12px]! [.etx-orig_&_h2]:[font-size:19px]! [.etx-orig_&_h2]:[font-weight:700]! [.etx-orig_&_h2]:[letter-spacing:-.01em]! [.etx-orig_.q-acc-prefs_&]:[grid-column:1/-1]!">
            <h2 id="pd">Your details</h2>
          </div>
          <form className="q-acc-form [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[gap:10px]! [.etx-orig_&_label]:[font-family:var(--font-mono),monospace]! [.etx-orig_&_label]:[font-size:10.5px]! [.etx-orig_&_label]:[letter-spacing:.14em]! [.etx-orig_&_label]:[text-transform:uppercase]! [.etx-orig_&_label]:[color:var(--dim)]! [.etx-orig_&_input]:[width:100%]! [.etx-orig_&_input]:[min-width:0]! [.etx-orig_&_input]:[padding:13px_14px]! [.etx-orig_&_input]:[border-radius:12px]! [.etx-orig_&_input]:[border:1px_solid_var(--line)]! [.etx-orig_&_input]:[background:var(--surface)]! [.etx-orig_&_input]:[font-size:15.5px]! [.etx-orig_&_input]:[color:var(--fg)]! [.etx-orig_&_input]:[outline:none]! [.etx-orig_&_input:focus]:[border-color:var(--accent)]! [.etx-orig_&_input:focus]:[box-shadow:0_0_0_4px_color-mix(in_srgb,var(--lime)_45%,transparent)]!" onSubmit={save} noValidate>
            <label htmlFor="pf-name">Full name</label>
            <input
              id="pf-name"
              type="text"
              autoComplete="name"
              maxLength={80}
              placeholder="e.g. Juan Dela Cruz"
              value={name}
              onChange={(e) => { setName(e.target.value); setFormError(''); }}
            />
            <p className="q-hint [.etx-orig_&]:[font-size:12px]! [.etx-orig_&]:[color:var(--dim)]!" style={{ margin: 0 }}>
              Leave blank to show “Your name” instead. 2–80 characters.
            </p>
            {formError ? (
              <p className="q-acc-note [.etx-orig_&]:[margin:0]! [.etx-orig_&]:[padding:10px_13px]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&]:[font-size:14px]! [.etx-orig_&.q-ok]:[background:var(--ok-bg)]! [.etx-orig_&.q-ok]:[color:var(--ok-ink)]! [.etx-orig_&.q-ok]:[border:1px_solid_var(--ok-line)]! [.etx-orig_&.q-err]:[background:var(--bad-bg)]! [.etx-orig_&.q-err]:[color:var(--bad-ink)]! [.etx-orig_&.q-err]:[border:1px_solid_var(--bad-line)]! q-err [.etx-orig_&]:[color:var(--down)]!" role="alert">{formError}</p>
            ) : null}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="submit" className="q-btn [.etx-orig_&]:[display:inline-flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:center]! [.etx-orig_&]:[gap:8px]! [.etx-orig_&]:[padding:10px_16px]! [.etx-orig_&]:[font-weight:500]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[transition:background_.15s]! [.etx-orig_&.q-danger]:[color:var(--down)]! [.etx-orig_&.q-danger]:[border-color:rgba(248,113,113,.4)]! [.etx-orig_&.q-danger]:[background:rgba(248,113,113,.06)]! [.etx-orig_&.q-sm]:[padding:5px_10px]! [.etx-orig_&.q-sm]:[font-size:12.5px]! [.etx-orig_&.q-sm]:[border-radius:8px]! [.etx-orig_&.q-full]:[width:100%]! [.etx-orig_&:disabled]:[opacity:.45]! [.etx-orig_&:disabled]:[cursor:not-allowed]! [.etx-orig_&.q-primary]:[border-color:transparent]! [.etx-orig_&.q-glow]:[box-shadow:none]! [.etx-orig_&]:[background:rgba(var(--s0-rgb),.8)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[color:var(--fg)]! [.etx-orig_&]:[-webkit-backdrop-filter:blur(8px)]! [.etx-orig_&]:[backdrop-filter:blur(8px)]! [.etx-orig_&:hover]:[background:var(--surface)]! [.etx-orig_&:hover]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[border-radius:999px]! [.etx-orig_&.q-glow:after]:[display:none]! [.etx-orig_&.q-primary]:[border-radius:999px]! [.etx-orig[data-theme=dark]_.q-pearl_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.7)]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&.q-primary]:[color:var(--on-lime)]! [.etx-orig_&.q-primary]:[background:var(--grad)]! [.etx-orig_&.q-primary]:[border:0]! [.etx-orig_&.q-primary]:[-webkit-clip-path:none]! [.etx-orig_&.q-primary]:[clip-path:none]! [.etx-orig_&.q-primary]:[font-weight:650]! [.etx-orig_&.q-primary]:[filter:none]! [.etx-orig_&.q-primary]:[box-shadow:0_8px_28px_-8px_rgba(var(--acc-rgb),.65),0_0_0_1px_rgba(255,255,255,.12)_inset]! [.etx-orig_&.q-primary]:[transition:transform_.15s,box-shadow_.2s]! [.etx-orig_&.q-primary:hover]:[background:var(--grad)]! [.etx-orig_&.q-primary:hover]:[transform:translateY(-1px)]! [.etx-orig_&.q-primary:hover]:[box-shadow:0_12px_36px_-8px_rgba(var(--acc-rgb),.9),0_0_0_1px_rgba(255,255,255,.2)_inset]! [.etx-orig_&.q-primary:hover]:[filter:brightness(1.08)]! [.etx-orig_&.q-ghost]:[border-color:var(--line-2)]! [.etx-orig_&.q-ghost]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary)]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary):hover]:[border-color:var(--accent)]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[color:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[box-shadow:0_8px_20px_-8px_rgba(221,_140,_110,.55)]! [.etx-orig:not([data-theme=dark])_&:not(.q-primary)]:[background:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [.etx-orig:not([data-theme=dark])_&.q-primary:hover]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [@media_(max-width:1023.98px)]:[.etx-orig_.q-an_.q-an-top_&]:[display:none]! [.etx-orig_.q-an-top_&]:[white-space:nowrap]! [.etx-orig_.q-an-top_&]:[flex:none]! [.etx-orig_.q-an-top_&]:[padding:7px_12px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[padding:6px_10px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[font-size:12px]! [.etx-orig_.q-acc-pref.q-out_&]:[color:var(--down)]! [.etx-orig_.q-acc-pref.q-out_&]:[border-color:color-mix(in_srgb,var(--down)_40%,var(--line))]! q-primary" disabled={saving || !dirty}>
                {saving ? 'Saving…' : 'Save profile'}
              </button>
              <button type="button" className="q-btn [.etx-orig_&]:[display:inline-flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:center]! [.etx-orig_&]:[gap:8px]! [.etx-orig_&]:[padding:10px_16px]! [.etx-orig_&]:[font-weight:500]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[transition:background_.15s]! [.etx-orig_&.q-danger]:[color:var(--down)]! [.etx-orig_&.q-danger]:[border-color:rgba(248,113,113,.4)]! [.etx-orig_&.q-danger]:[background:rgba(248,113,113,.06)]! [.etx-orig_&.q-sm]:[padding:5px_10px]! [.etx-orig_&.q-sm]:[font-size:12.5px]! [.etx-orig_&.q-sm]:[border-radius:8px]! [.etx-orig_&.q-full]:[width:100%]! [.etx-orig_&:disabled]:[opacity:.45]! [.etx-orig_&:disabled]:[cursor:not-allowed]! [.etx-orig_&.q-primary]:[border-color:transparent]! [.etx-orig_&.q-glow]:[box-shadow:none]! [.etx-orig_&]:[background:rgba(var(--s0-rgb),.8)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[color:var(--fg)]! [.etx-orig_&]:[-webkit-backdrop-filter:blur(8px)]! [.etx-orig_&]:[backdrop-filter:blur(8px)]! [.etx-orig_&:hover]:[background:var(--surface)]! [.etx-orig_&:hover]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[border-radius:999px]! [.etx-orig_&.q-glow:after]:[display:none]! [.etx-orig_&.q-primary]:[border-radius:999px]! [.etx-orig[data-theme=dark]_.q-pearl_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.7)]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&.q-primary]:[color:var(--on-lime)]! [.etx-orig_&.q-primary]:[background:var(--grad)]! [.etx-orig_&.q-primary]:[border:0]! [.etx-orig_&.q-primary]:[-webkit-clip-path:none]! [.etx-orig_&.q-primary]:[clip-path:none]! [.etx-orig_&.q-primary]:[font-weight:650]! [.etx-orig_&.q-primary]:[filter:none]! [.etx-orig_&.q-primary]:[box-shadow:0_8px_28px_-8px_rgba(var(--acc-rgb),.65),0_0_0_1px_rgba(255,255,255,.12)_inset]! [.etx-orig_&.q-primary]:[transition:transform_.15s,box-shadow_.2s]! [.etx-orig_&.q-primary:hover]:[background:var(--grad)]! [.etx-orig_&.q-primary:hover]:[transform:translateY(-1px)]! [.etx-orig_&.q-primary:hover]:[box-shadow:0_12px_36px_-8px_rgba(var(--acc-rgb),.9),0_0_0_1px_rgba(255,255,255,.2)_inset]! [.etx-orig_&.q-primary:hover]:[filter:brightness(1.08)]! [.etx-orig_&.q-ghost]:[border-color:var(--line-2)]! [.etx-orig_&.q-ghost]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary)]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary):hover]:[border-color:var(--accent)]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[color:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[box-shadow:0_8px_20px_-8px_rgba(221,_140,_110,.55)]! [.etx-orig:not([data-theme=dark])_&:not(.q-primary)]:[background:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [.etx-orig:not([data-theme=dark])_&.q-primary:hover]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [@media_(max-width:1023.98px)]:[.etx-orig_.q-an_.q-an-top_&]:[display:none]! [.etx-orig_.q-an-top_&]:[white-space:nowrap]! [.etx-orig_.q-an-top_&]:[flex:none]! [.etx-orig_.q-an-top_&]:[padding:7px_12px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[padding:6px_10px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[font-size:12px]! [.etx-orig_.q-acc-pref.q-out_&]:[color:var(--down)]! [.etx-orig_.q-acc-pref.q-out_&]:[border-color:color-mix(in_srgb,var(--down)_40%,var(--line))]!" onClick={reset} disabled={saving || !dirty}>
                Reset
              </button>
            </div>
          </form>
        </section>
      </div>

      {pickerOpen ? (
        <div
          className="q-avp-scrim [.etx-orig_&]:[position:fixed]! [.etx-orig_&]:[inset:0]! [.etx-orig_&]:[z-index:60]! [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[place-items:center]! [.etx-orig_&]:[padding:16px]! [.etx-orig_&]:[background:rgba(23,_17,_14,.55)]! [.etx-orig_&]:[-webkit-backdrop-filter:blur(6px)]! [.etx-orig_&]:[backdrop-filter:blur(6px)]! [.etx-orig_&]:[animation:avp-fade_.18s_ease_both]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_&]:[animation:none]!"
          role="presentation"
          onClick={(e) => { if (e.target === e.currentTarget) setPickerOpen(false); }}
        >
          <div className="q-avp [.etx-orig_&]:[width:min(520px,100%)]! [.etx-orig_&]:[max-height:calc(100dvh_-_32px)]! [.etx-orig_&]:[overflow:auto]! [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[gap:16px]! [.etx-orig_&]:[padding:24px]! [.etx-orig_&]:[border-radius:26px]! [.etx-orig_&]:[background:var(--surface)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[box-shadow:0_40px_90px_-30px_rgba(0,0,0,.5)]! [.etx-orig_&]:[animation:avp-in_.28s_cubic-bezier(.16,1,.3,1)_both]! [.etx-orig_&_header]:[display:flex]! [.etx-orig_&_header]:[justify-content:space-between]! [.etx-orig_&_header]:[gap:12px]! [.etx-orig_&_header]:[align-items:flex-start]! [.etx-orig_&_h2]:[font-size:20px]! [.etx-orig_&_h2]:[font-weight:700]! [.etx-orig_&_header_p]:[margin:4px_0_0]! [.etx-orig_&_header_p]:[font-size:13.5px]! [.etx-orig_&_header_p]:[color:var(--muted)]! [.etx-orig_&_footer]:[display:flex]! [.etx-orig_&_footer]:[justify-content:flex-end]! [.etx-orig_&_footer]:[align-items:center]! [.etx-orig_&_footer]:[gap:12px]! [.etx-orig_&_footer]:[flex-wrap:wrap]! [.etx-orig_&_footer>div]:[display:flex]! [.etx-orig_&_footer>div]:[gap:8px]! [@media_(max-width:620px)]:[.etx-orig_&]:[padding:20px]! [@media_(max-width:620px)]:[.etx-orig_&]:[border-radius:22px]! [@media_(prefers-reduced-motion:reduce)]:[.etx-orig_&]:[animation:none]!" role="dialog" aria-modal="true" aria-labelledby="avp-t">
            <header>
              <div>
                <h2 id="avp-t">Choose your avatar</h2>
                <p>Pick your robot. You can change it any time.</p>
              </div>
              <button
                type="button"
                className="q-avp-x [.etx-orig_&]:[width:34px]! [.etx-orig_&]:[height:34px]! [.etx-orig_&]:[border-radius:50%]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[background:var(--surface-2)]! [.etx-orig_&]:[color:var(--fg)]! [.etx-orig_&]:[font-size:20px]! [.etx-orig_&]:[line-height:1]! [.etx-orig_&]:[cursor:pointer]!"
                onClick={() => setPickerOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </header>
            <div className="q-avp-grid [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[grid-template-columns:repeat(4,minmax(0,1fr))]! [.etx-orig_&]:[gap:12px_8px]! [@media_(max-width:620px)]:[.etx-orig_&]:[gap:8px_4px]!" role="radiogroup" aria-label="Avatars">
              {AVATARS.map((k) => {
                const m = ROBOT_META[k];
                const selected = pick === k;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-label={`${m.name} · Night`}
                    title={`${m.name} · Night`}
                    aria-checked={selected}
                    className={`q-avp-opt [.etx-orig_&]:[position:relative]! [.etx-orig_&]:[display:grid]! [.etx-orig_&]:[justify-items:center]! [.etx-orig_&]:[gap:6px]! [.etx-orig_&]:[padding:8px_4px_6px]! [.etx-orig_&]:[border:0]! [.etx-orig_&]:[border-radius:18px]! [.etx-orig_&]:[background:transparent]! [.etx-orig_&]:[color:var(--muted)]! [.etx-orig_&]:[font-size:11.5px]! [.etx-orig_&]:[font-weight:600]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[transition:background_.15s,transform_.15s]! [.etx-orig_&:hover]:[background:var(--fill-1)]! [.etx-orig_&.q-on]:[background:color-mix(in_srgb,var(--lime)_18%,transparent)]! [.etx-orig_&.q-on]:[color:var(--fg)]! [.etx-orig_&_i]:[position:absolute]! [.etx-orig_&_i]:[top:4px]! [.etx-orig_&_i]:[right:12%]! [.etx-orig_&_i]:[width:22px]! [.etx-orig_&_i]:[height:22px]! [.etx-orig_&_i]:[border-radius:50%]! [.etx-orig_&_i]:[display:none]! [.etx-orig_&_i]:[place-items:center]! [.etx-orig_&_i]:[font-style:normal]! [.etx-orig_&_i]:[font-size:12px]! [.etx-orig_&_i]:[font-weight:800]! [.etx-orig_&_i]:[background:var(--lime)]! [.etx-orig_&_i]:[color:var(--on-lime)]! [.etx-orig_&_i]:[box-shadow:0_0_0_2px_var(--surface)]! [.etx-orig_&.q-on_i]:[display:grid]!${selected ? ' q-on' : ''}`}
                    onClick={() => setPick(k)}
                  >
                    <span
                      className="q-avt [.etx-orig_&]:[display:block]! [.etx-orig_&]:[flex:none]! [.etx-orig_&]:[border-radius:50%]! [.etx-orig_&]:[object-fit:cover]! [.etx-orig_.q-an-user-av_&]:[width:38px]! [.etx-orig_.q-an-user-av_&]:[height:38px]! [.etx-orig_.q-avp-opt_&]:[width:100%]! [.etx-orig_.q-avp-opt_&]:[max-width:76px]! [.etx-orig_.q-avp-opt_&]:[height:auto]! [.etx-orig_.q-avp-opt_&]:[aspect-ratio:1]! [.etx-orig_.q-avp-opt_&]:[border-radius:50%]! [.etx-orig_.q-avp-opt_&]:[box-shadow:0_0_0_0_transparent]! [.etx-orig_.q-avp-opt_&]:[transition:box-shadow_.15s,transform_.2s]! [.etx-orig_.q-avp-opt:hover_&]:[transform:translateY(-2px)_scale(1.04)]! [.etx-orig_.q-avp-opt.q-on_&]:[box-shadow:0_0_0_3px_var(--surface),0_0_0_6px_var(--lime)]! [.etx-orig_.q-me-lic-av_&]:[width:50px]! [.etx-orig_.q-me-lic-av_&]:[height:50px]! [.etx-orig_.q-me-lic-av_&]:[border-radius:50%]! [.etx-orig_.q-me-lic-av_&]:[display:block]! [.etx-orig_.q-me-lic-av_&]:[background:#4A3021]! q-avt-rb [.etx-orig_&]:[position:relative]! [.etx-orig_&]:[overflow:hidden]! [.etx-orig_&]:[isolation:isolate]! [.etx-orig_&]:[aspect-ratio:1]! [.etx-orig_&]:[line-height:0]! [.etx-orig_&]:[background:radial-gradient(120%_90%_at_30%_15%,color-mix(in_srgb,var(--av-a)_55%,#fff)_0,var(--av-a)_45%,var(--av-b)_100%)]! [.etx-orig_&.q-avt-night]:[background:radial-gradient(90%_80%_at_50%_35%,color-mix(in_srgb,var(--av-a)_38%,#3E281C)_0,#312016_60%,#1F140E_100%)]! [.etx-orig_&.q-avt-night]:[box-shadow:inset_0_0_0_2px_color-mix(in_srgb,var(--av-a)_70%,transparent)]! q-avt-night avp-img"
                      role="img"
                      aria-label={`${m.name} · Night`}
                      style={{ width: 72, height: 72, '--av-a': m.a, '--av-b': m.b }}
                    >
                      <span className="q-avt-rb-in [.etx-orig_&]:[position:absolute]! [.etx-orig_&]:[left:-12.5%]! [.etx-orig_&]:[top:-5%]! [.etx-orig_&]:[width:125%]! [.etx-orig_&]:[pointer-events:none]! [.etx-orig_&_*]:[animation:none]!">
                        <Robot kind={k} size={90} glow={m.glow} />
                      </span>
                    </span>
                    <i aria-hidden="true">✓</i>
                  </button>
                );
              })}
            </div>
            <footer>
              <button type="button" className="q-btn [.etx-orig_&]:[display:inline-flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:center]! [.etx-orig_&]:[gap:8px]! [.etx-orig_&]:[padding:10px_16px]! [.etx-orig_&]:[font-weight:500]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[transition:background_.15s]! [.etx-orig_&.q-danger]:[color:var(--down)]! [.etx-orig_&.q-danger]:[border-color:rgba(248,113,113,.4)]! [.etx-orig_&.q-danger]:[background:rgba(248,113,113,.06)]! [.etx-orig_&.q-sm]:[padding:5px_10px]! [.etx-orig_&.q-sm]:[font-size:12.5px]! [.etx-orig_&.q-sm]:[border-radius:8px]! [.etx-orig_&.q-full]:[width:100%]! [.etx-orig_&:disabled]:[opacity:.45]! [.etx-orig_&:disabled]:[cursor:not-allowed]! [.etx-orig_&.q-primary]:[border-color:transparent]! [.etx-orig_&.q-glow]:[box-shadow:none]! [.etx-orig_&]:[background:rgba(var(--s0-rgb),.8)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[color:var(--fg)]! [.etx-orig_&]:[-webkit-backdrop-filter:blur(8px)]! [.etx-orig_&]:[backdrop-filter:blur(8px)]! [.etx-orig_&:hover]:[background:var(--surface)]! [.etx-orig_&:hover]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[border-radius:999px]! [.etx-orig_&.q-glow:after]:[display:none]! [.etx-orig_&.q-primary]:[border-radius:999px]! [.etx-orig[data-theme=dark]_.q-pearl_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.7)]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&.q-primary]:[color:var(--on-lime)]! [.etx-orig_&.q-primary]:[background:var(--grad)]! [.etx-orig_&.q-primary]:[border:0]! [.etx-orig_&.q-primary]:[-webkit-clip-path:none]! [.etx-orig_&.q-primary]:[clip-path:none]! [.etx-orig_&.q-primary]:[font-weight:650]! [.etx-orig_&.q-primary]:[filter:none]! [.etx-orig_&.q-primary]:[box-shadow:0_8px_28px_-8px_rgba(var(--acc-rgb),.65),0_0_0_1px_rgba(255,255,255,.12)_inset]! [.etx-orig_&.q-primary]:[transition:transform_.15s,box-shadow_.2s]! [.etx-orig_&.q-primary:hover]:[background:var(--grad)]! [.etx-orig_&.q-primary:hover]:[transform:translateY(-1px)]! [.etx-orig_&.q-primary:hover]:[box-shadow:0_12px_36px_-8px_rgba(var(--acc-rgb),.9),0_0_0_1px_rgba(255,255,255,.2)_inset]! [.etx-orig_&.q-primary:hover]:[filter:brightness(1.08)]! [.etx-orig_&.q-ghost]:[border-color:var(--line-2)]! [.etx-orig_&.q-ghost]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary)]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary):hover]:[border-color:var(--accent)]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[color:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[box-shadow:0_8px_20px_-8px_rgba(221,_140,_110,.55)]! [.etx-orig:not([data-theme=dark])_&:not(.q-primary)]:[background:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [.etx-orig:not([data-theme=dark])_&.q-primary:hover]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [@media_(max-width:1023.98px)]:[.etx-orig_.q-an_.q-an-top_&]:[display:none]! [.etx-orig_.q-an-top_&]:[white-space:nowrap]! [.etx-orig_.q-an-top_&]:[flex:none]! [.etx-orig_.q-an-top_&]:[padding:7px_12px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[padding:6px_10px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[font-size:12px]! [.etx-orig_.q-acc-pref.q-out_&]:[color:var(--down)]! [.etx-orig_.q-acc-pref.q-out_&]:[border-color:color-mix(in_srgb,var(--down)_40%,var(--line))]!" onClick={() => setPickerOpen(false)}>Cancel</button>
              <button
                type="button"
                className="q-btn [.etx-orig_&]:[display:inline-flex]! [.etx-orig_&]:[align-items:center]! [.etx-orig_&]:[justify-content:center]! [.etx-orig_&]:[gap:8px]! [.etx-orig_&]:[padding:10px_16px]! [.etx-orig_&]:[font-weight:500]! [.etx-orig_&]:[cursor:pointer]! [.etx-orig_&]:[transition:background_.15s]! [.etx-orig_&.q-danger]:[color:var(--down)]! [.etx-orig_&.q-danger]:[border-color:rgba(248,113,113,.4)]! [.etx-orig_&.q-danger]:[background:rgba(248,113,113,.06)]! [.etx-orig_&.q-sm]:[padding:5px_10px]! [.etx-orig_&.q-sm]:[font-size:12.5px]! [.etx-orig_&.q-sm]:[border-radius:8px]! [.etx-orig_&.q-full]:[width:100%]! [.etx-orig_&:disabled]:[opacity:.45]! [.etx-orig_&:disabled]:[cursor:not-allowed]! [.etx-orig_&.q-primary]:[border-color:transparent]! [.etx-orig_&.q-glow]:[box-shadow:none]! [.etx-orig_&]:[background:rgba(var(--s0-rgb),.8)]! [.etx-orig_&]:[border:1px_solid_var(--line)]! [.etx-orig_&]:[color:var(--fg)]! [.etx-orig_&]:[-webkit-backdrop-filter:blur(8px)]! [.etx-orig_&]:[backdrop-filter:blur(8px)]! [.etx-orig_&:hover]:[background:var(--surface)]! [.etx-orig_&:hover]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[border-radius:999px]! [.etx-orig_&.q-glow:after]:[display:none]! [.etx-orig_&.q-primary]:[border-radius:999px]! [.etx-orig[data-theme=dark]_.q-pearl_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.7)]! [.etx-orig_&]:[border-radius:12px]! [.etx-orig_&.q-primary]:[color:var(--on-lime)]! [.etx-orig_&.q-primary]:[background:var(--grad)]! [.etx-orig_&.q-primary]:[border:0]! [.etx-orig_&.q-primary]:[-webkit-clip-path:none]! [.etx-orig_&.q-primary]:[clip-path:none]! [.etx-orig_&.q-primary]:[font-weight:650]! [.etx-orig_&.q-primary]:[filter:none]! [.etx-orig_&.q-primary]:[box-shadow:0_8px_28px_-8px_rgba(var(--acc-rgb),.65),0_0_0_1px_rgba(255,255,255,.12)_inset]! [.etx-orig_&.q-primary]:[transition:transform_.15s,box-shadow_.2s]! [.etx-orig_&.q-primary:hover]:[background:var(--grad)]! [.etx-orig_&.q-primary:hover]:[transform:translateY(-1px)]! [.etx-orig_&.q-primary:hover]:[box-shadow:0_12px_36px_-8px_rgba(var(--acc-rgb),.9),0_0_0_1px_rgba(255,255,255,.2)_inset]! [.etx-orig_&.q-primary:hover]:[filter:brightness(1.08)]! [.etx-orig_&.q-ghost]:[border-color:var(--line-2)]! [.etx-orig_&.q-ghost]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary)]:[border-color:var(--line-2)]! [.etx-orig_&:not(.q-primary)]:[background:rgba(var(--s0-rgb),.5)]! [.etx-orig_&:not(.q-primary):hover]:[border-color:var(--accent)]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[color:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[box-shadow:0_8px_20px_-8px_rgba(221,_140,_110,.55)]! [.etx-orig:not([data-theme=dark])_&:not(.q-primary)]:[background:#fff]! [.etx-orig:not([data-theme=dark])_&.q-primary]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [.etx-orig:not([data-theme=dark])_&.q-primary:hover]:[background:linear-gradient(90deg,#DE8E70,#D2977A)]! [@media_(max-width:1023.98px)]:[.etx-orig_.q-an_.q-an-top_&]:[display:none]! [.etx-orig_.q-an-top_&]:[white-space:nowrap]! [.etx-orig_.q-an-top_&]:[flex:none]! [.etx-orig_.q-an-top_&]:[padding:7px_12px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[padding:6px_10px]! [@media_(max-width:380px)]:[.etx-orig_.q-an-top_&]:[font-size:12px]! [.etx-orig_.q-acc-pref.q-out_&]:[color:var(--down)]! [.etx-orig_.q-acc-pref.q-out_&]:[border-color:color-mix(in_srgb,var(--down)_40%,var(--line))]! q-primary"
                onClick={confirmPick}
                disabled={!pick || pick === avatar}
              >
                Save avatar
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </div>
  );
}
