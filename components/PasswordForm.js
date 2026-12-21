'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from './icons.js';
import { api, toast, Spinner } from './ui.js';
import { Alert } from './ui/alert.js';
import { Button } from './ui/button.js';
import { Input } from './ui/input.js';
import { Field } from './ui/field.js';
import { passwordProblem, passwordStrength } from '../lib/validation.js';
import { cn } from '../lib/utils.js';

function PwField({ id, label, value, onChange, placeholder, autoComplete, hint, show, onToggle, error }) {
  return (
    <Field variant="app" htmlFor={id} label={label} hint={hint}>
      <div className="relative">
        <Input
          variant="app"
          id={id}
          className="pr-[46px]!"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={error || undefined}
        />
        <button
          type="button"
          className="absolute right-[6px] top-1/2 [transform:translateY(-50%)] w-[34px] h-[34px] rounded-[10px] [border:0] bg-transparent text-[var(--ap-muted)] grid place-items-center cursor-pointer [transition:.15s] hover:text-[var(--ap-ink)] hover:bg-[color-mix(in_srgb,var(--ap-ink)_7%,transparent)]"
          onClick={onToggle}
          aria-label={show ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          <Icon name={show ? 'eyeOff' : 'eye'} size={17} />
        </button>
      </div>
    </Field>
  );
}

export default function PasswordForm({ forced = false, role = 'member', homeHref }) {
  const router = useRouter();
  const staff = role === 'admin' || role === 'csr';
  const dest = homeHref || (staff ? '/admin' : '/app');

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const strength = passwordStrength(next);
  const problem = next ? passwordProblem(next) : '';
  const rules = [
    { ok: next.length >= 6, text: 'At least 6 characters' },
    { ok: /[A-Za-z]/.test(next) && /\d/.test(next), text: 'Mix of letters and numbers' },
    { ok: next.length >= 10 || /[^A-Za-z0-9]/.test(next), text: 'Bonus strength: 10+ characters or a symbol' },
    { ok: !problem && next.length > 0, text: 'Not a common or easily guessed password' },
  ];

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setDone(false);
    if (!current) { setError('Enter your current password.'); return; }
    if (!next) { setError('Enter a new password.'); return; }
    const p = passwordProblem(next);
    if (p) { setError(p); return; }
    if (next !== confirm) { setError("The two passwords don't match."); return; }
    if (next === current) { setError('Choose a password different from your current one.'); return; }
    setBusy(true);
    try {
      await api('/api/account/password', {
        method: 'POST',
        body: { current_password: current, new_password: next, confirm_password: confirm },
      });
      setCurrent(''); setNext(''); setConfirm('');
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
      setError(err.message || 'Could not update your password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="relative flex flex-col gap-[12px] rounded-[22px] border border-solid border-[var(--ap-border)] bg-[var(--ap-card-bg)] p-[24px] shadow-[var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease] [@media(max-width:560px)]:p-[16px] [.admin-login-card_&]:p-0! [.admin-login-card_&]:[border:0]! [.admin-login-card_&]:bg-transparent! [.admin-login-card_&]:shadow-none!"
      onSubmit={submit}
      noValidate
    >
      {forced ? (
        <Alert variant="warn" className="mb-[16px] [&_svg]:mt-0!">
          <Icon name="shield" size={18} />
          <span><b>Password change required.</b> For your security, please choose a new password before continuing{staff ? ' to the admin panel' : ''}.</span>
        </Alert>
      ) : null}
      {done ? (
        <Alert variant="ok" className="mb-[16px] [&_svg]:mt-0!">
          <Icon name="check" size={18} />
          <span><b>Password updated.</b> Use your new password the next time you sign in. <Link href={staff ? '/admin' : '/app/account'} className="inline-flex items-center gap-[4px] font-[650] text-primary text-[13px] cursor-pointer bg-transparent border-0 p-0 no-underline hover:underline hover:[text-underline-offset:3px] dark:text-[#E8B39A]">Continue <Icon name="arrowRight" size={13} /></Link></span>
        </Alert>
      ) : null}

      <PwField
        id="pw-current" label="Current password" value={current} onChange={setCurrent}
        placeholder="Enter your current password" autoComplete="current-password"
        show={show.current} onToggle={() => setShow((s) => ({ ...s, current: !s.current }))}
      />

      <PwField
        id="pw-new" label="New password" value={next} onChange={(v) => { setNext(v); setError(''); setDone(false); }}
        placeholder="At least 6 characters" autoComplete="new-password"
        show={show.next} onToggle={() => setShow((s) => ({ ...s, next: !s.next }))}
      />

      {next ? (
        <div className="flex items-center justify-between gap-[10px] -mt-[4px]">
          <div className="flex items-center gap-[4px] flex-1">
            {[1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={cn(
                  'flex-1 h-[6px] rounded-[999px] [transition:background_.2s]',
                  strength.score >= i
                    ? strength.score === 1
                      ? 'bg-[var(--error)]'
                      : strength.score === 2
                        ? 'bg-[var(--warning)]'
                        : strength.score === 3
                          ? 'bg-[var(--primary)]'
                          : 'bg-[linear-gradient(90deg,var(--primary),var(--accent))]'
                    : 'bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)]'
                )}
              />
            ))}
          </div>
          <span className="text-[11.5px] text-[var(--ap-muted)] whitespace-nowrap">Strength: <b className="text-[var(--ap-ink)] font-bold">{strength.label || '—'}</b></span>
        </div>
      ) : null}

      <ul className="list-none [margin:-2px_0_0] p-0 flex flex-col gap-[5px]">
        {rules.map((r) => (
          <li
            key={r.text}
            className={cn(
              'flex items-center gap-[6px] text-[11.5px] leading-[1.4]',
              r.ok ? 'text-[var(--ap-green)] font-semibold [&_svg]:opacity-100!' : 'text-[var(--ap-muted)] [&_svg]:opacity-[.55]'
            )}
          >
            <Icon name={r.ok ? 'check' : 'minus'} size={13} /> {r.text}
          </li>
        ))}
      </ul>

      <PwField
        id="pw-confirm" label="Confirm new password" value={confirm} onChange={(v) => { setConfirm(v); setError(''); }}
        placeholder="Re-type your new password" autoComplete="new-password"
        show={show.confirm} onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
        hint={confirm && confirm !== next ? 'Passwords do not match yet.' : undefined}
      />

      {error ? (
        <Alert variant="bad" className="[&_svg]:mt-0!">
          <Icon name="warning" size={17} />
          <span>{error}</span>
        </Alert>
      ) : null}

      <Button
        type="submit"
        variant="primary"
        size="xl"
        disabled={busy}
        className="flex! w-full [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease]!"
      >
        {busy ? <Spinner label="Updating password…" small /> : <><Icon name="key" size={17} /> {forced ? 'Set new password & continue' : 'Update password'}</>}
      </Button>
      {forced ? <p className="text-[11px] leading-[1.5] text-[var(--ap-muted)] text-center m-0">You’ll continue to {staff ? 'the admin panel' : 'your dashboard'} right after saving.</p> : null}
    </form>
  );
}
