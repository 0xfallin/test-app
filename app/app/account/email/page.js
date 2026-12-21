'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '../../../../components/icons.js';
import { useApi, api, toast, ErrorBox, PageHead, Spinner } from '../../../../components/ui.js';
import EmotradexLoader from '../../../../components/EmotradexLoader.js';
import { nicePhone } from '../../../../lib/format.js';


const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_PRIMARY = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!`;
const BTN_SOFT = `${BTN_BASE} text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!`;
const BTN_SOFT_SM = `${BTN_SOFT} ${BTN_SM}`;
const BTN_GHOST = `${BTN_BASE} bg-transparent!`;
const BTN_GHOST_SM = `${BTN_GHOST} ${BTN_SM}`;

const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_DOT = `before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current`;
const CHIP_SLATE = `${CHIP} bg-[var(--ap-slate-soft)] text-muted`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const CHIP_WARN = `${CHIP} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`;

const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_LG = `${CARD} p-[24px] max-[560px]:p-[16px]`;
const CARD_TINT = `${CARD_LG} bg-[linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;
const BANNER = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_INFO = `${BANNER} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;
const BANNER_WARN = `${BANNER} bg-[var(--ap-gold-soft)] text-[color:color-mix(in_srgb,var(--ap-gold)_78%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-gold)_25%,transparent)]`;
const BANNER_BAD = `${BANNER} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]`;
const BANNER_OK = `${BANNER} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] border-[color-mix(in_srgb,var(--ap-green)_22%,transparent)]`;

const GRID_TWO = `grid gap-4 grid-cols-2 max-[960px]:grid-cols-1 items-start`;
const FORM_STACK = `flex flex-col gap-[14px]`;
const FIELD = `flex flex-col gap-[6px] min-w-0 [&>label]:flex [&>label]:items-center [&>label]:justify-between [&>label]:gap-[8px] [&>label]:text-[12px] [&>label]:font-[700] [&>label]:text-muted [&>label]:tracking-[.01em]`;
const INPUT = `w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-dim placeholder:font-[450] focus:outline-none focus:border-[color:var(--ap-violet)] focus:shadow-[0_0_0_3px_var(--ap-violet-soft)]`;
const HINT = `text-[11.5px] text-muted leading-[1.45]`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const PROFILE_PREVIEW = `flex items-center gap-3 p-3 rounded-[18px] bg-[color-mix(in_srgb,var(--ap-ink)_3%,var(--surface,#fff))] border border-line max-[560px]:flex-wrap [&_b]:block [&_b]:text-[15px] [&_b]:font-[730] [&_b]:tracking-[-.015em] [&_b]:[overflow-wrap:anywhere] [&_small]:block [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:mt-px`;

const LIST = `flex flex-col`;
const ROW = `group flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 first:pt-[2px] last:pb-[2px] last:border-b-0`;
const ROW_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-base [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]`;
const ROW_IC_TONES = {
  mint: `${ROW_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
  sky: `${ROW_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  violet: `${ROW_IC} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`,
};
const ROW_TX = `flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:truncate [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:truncate`;

const MONO = `font-mono tabular-nums`;

export default function EmailPage() {
  const router = useRouter();
  const { data, loading, error, reload, setData } = useApi('/api/account');
  const [email, setEmail] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (data?.user && !ready) {
      setEmail(data.user.email || '');
      setReady(true);
    }
  }, [data, ready]);

  if (loading && !data) return <EmotradexLoader label="Loading your account" />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const user = data.user;
  const savedEmail = user.email || '';
  const verified = !!user.email_verified;
  const dirty = email.trim().toLowerCase() !== savedEmail.toLowerCase();
  const looksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim().toLowerCase());

  function apply(res) {
    setData({ ...data, ...res, user: res.user, security: res.security || data.security, settings: res.settings || data.settings });
  }

  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    const clean = email.trim().toLowerCase();
    if (!looksValid) { setFormError('Enter a valid email address, like name@example.com.'); return; }
    setSaving(true);
    try {
      const res = await api('/api/account', { method: 'PATCH', body: { action: 'update_email', email: clean } });
      apply(res);
      setEmail(clean);
      toast(savedEmail && savedEmail !== clean ? 'Recovery email updated' : 'Recovery email saved');
      router.refresh();
    } catch (err) {
      setFormError(err.message || 'Could not save your email.');
    } finally {
      setSaving(false);
    }
  }

  async function verify() {
    if (verifying || !savedEmail) return;
    setVerifying(true);
    setFormError('');
    try {
      const res = await api('/api/account', { method: 'PATCH', body: { action: 'verify_email' } });
      apply(res);
      toast('Email verified');
      router.refresh();
    } catch (err) {
      setFormError(err.message || 'Could not verify your email.');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div>
      <PageHead
        back={{ href: '/app/account', label: 'Account' }}
        icon="email"
        eyebrow="Account recovery"
        title="Recovery email"
        sub="Add an email address so support can help you recover your account and send important updates."
        actions={<Link href="/app/account" className={BTN_GHOST_SM}><Icon name="arrowLeft" size={15} /> Back to account</Link>}
      />

      <div className={GRID_TWO}>
        <form onSubmit={save} className={`${CARD_LG} ${FORM_STACK}`} noValidate>
          <div className={`${CARD_H} mb-[2px]!`}>
            <h3><Icon name="email" size={17} /> Email address</h3>
            {savedEmail ? (
              <span className={`${verified ? CHIP_OK : CHIP_WARN} ${CHIP_DOT}`}>{verified ? 'Verified' : 'Not verified'}</span>
            ) : (
              <span className={CHIP_SLATE}>Not added</span>
            )}
          </div>

          <div className={`${PROFILE_PREVIEW} mb-[2px]`}>
            <span className={`${ROW_IC_TONES.violet} w-[46px]! h-[46px]! rounded-[15px]!`}><Icon name="user" size={21} /></span>
            <div className="min-w-0">
              <b>{user.full_name || 'EmotradeX member'}</b>
              <small>{nicePhone(user.username)} · sign-in number</small>
            </div>
          </div>

          <div className={FIELD}>
            <label htmlFor="em-email">Recovery email</label>
            <input
              id="em-email" type="email" className={INPUT} autoComplete="email" inputMode="email" maxLength={120}
              placeholder="you@example.com" value={email}
              onChange={(e) => { setEmail(e.target.value); setFormError(''); }}
            />
            <span className={HINT}>{savedEmail ? 'Changing your email marks it unverified until you confirm the new address.' : 'Used only for account recovery and important notices.'}</span>
          </div>

          {formError ? <div className={BANNER_BAD}><Icon name="warning" size={17} /><span>{formError}</span></div> : null}

          <div className="flex gap-2 flex-wrap">
            <button type="submit" className={BTN_PRIMARY} disabled={saving || !dirty || !email.trim()}>
              {saving ? <Spinner label="Saving…" small /> : <><Icon name="check" size={16} /> {savedEmail ? 'Update email' : 'Save email'}</>}
            </button>
            {savedEmail && !dirty && !verified ? (
              <button type="button" className={BTN_SOFT} onClick={verify} disabled={verifying}>
                {verifying ? <Spinner label="Verifying…" small /> : <><Icon name="shield" size={16} /> Verify email</>}
              </button>
            ) : null}
            {dirty ? <button type="button" className={BTN_GHOST} onClick={() => { setEmail(savedEmail); setFormError(''); }} disabled={saving}>Reset</button> : null}
          </div>

          {savedEmail && verified ? (
            <div className={BANNER_OK}><Icon name="check" size={17} /><span><b>{savedEmail}</b> is verified and ready for account recovery.</span></div>
          ) : savedEmail && !verified ? (
            <div className={BANNER_WARN}><Icon name="info" size={17} /><span><b>{savedEmail}</b> hasn’t been verified yet. Tap “Verify email” to confirm this address.</span></div>
          ) : null}
        </form>

        <div className="flex flex-col gap-4">
          <div className={CARD_TINT}>
            <div className={CARD_H}><h3><Icon name="shield" size={17} /> Why add an email?</h3></div>
            <div className={LIST}>
              <div className={ROW}><span className={ROW_IC_TONES.mint}><Icon name="key" size={17} /></span><span className={ROW_TX}><b>Account recovery</b><small>Support can confirm your identity faster if you lose access</small></span></div>
              <div className={ROW}><span className={ROW_IC_TONES.sky}><Icon name="bell" size={17} /></span><span className={ROW_TX}><b>Important updates</b><small>Security notices and payout changes reach you even off-app</small></span></div>
              <div className={ROW}><span className={ROW_IC_TONES.violet}><Icon name="shield" size={17} /></span><span className={ROW_TX}><b>Never shared</b><small>Your email stays private and is never shown to other members</small></span></div>
            </div>
          </div>
          <div className={CARD_LG}>
            <div className={CARD_H}><h3><Icon name="lock" size={17} /> Keep your account safe</h3></div>
            <p className={`${MINI_NOTE} mb-3`}>Your 10-digit phone number is your sign-in username. We’ll never ask for your password or one-time codes in chat.</p>
            <div className="flex gap-2 flex-wrap">
              <Link href="/app/account/password" className={BTN_SOFT_SM}><Icon name="key" size={15} /> Change password</Link>
              <Link href="/app/support" className={BTN_GHOST_SM}><Icon name="support" size={15} /> Contact support</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
