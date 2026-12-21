'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApi, api, toast, publishBalance, celebrate, reducedMotion } from '../ui.js';
import { peso, maskAccount } from '../../lib/format.js';
import { MSVG } from './msvgs.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];
const WALLET_KINDS = ['ewallet', 'bank'];
const WALLET_TAB_LABEL = { ewallet: 'E-wallet', bank: 'Bank' };
const CH_LABEL = { gcash: 'GCash', maya: 'Maya', gotyme: 'GoTyme' };
const PRESET_VALUES = [500, 1000, 5000];

function vibrate(ms = 8) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms);
  } catch {}
}

function isBankWallet(w) {
  return !!w && (w.kind === 'bank' || w.channel === 'bank');
}

function walletLabel(w) {
  if (!w) return 'Payout wallet';
  if (isBankWallet(w)) return w.bank || 'Bank account';
  return CH_LABEL[w.channel] || w.channel || 'E-wallet';
}

function formatDigits(value) {
  if (!value) return '0';
  const n = String(value).replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  return n.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function WalletTile({ w }) {
  const label = walletLabel(w);
  if (isBankWallet(w)) {
    return (
      <span className="pw-tile bank">
        <svg className="pw-bankmark" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 9.2 12 4.5l8.5 4.7" />
          <path d="M4.5 9.5h15" />
          <path d="M6.5 10v7M10 10v7M14 10v7M17.5 10v7" />
          <path d="M4 19.5h16" />
        </svg>
      </span>
    );
  }
  return (
    <span className="pw-tile">
      <img className="pl-img" src={`/brand/pay/${w.channel}.svg`} height="20" alt={label} />
    </span>
  );
}

function Keypad({ open, onKey, decimalOff }) {
  const used = useRef(false);
  const timers = useRef({});
  const stop = useCallback(() => {
    clearTimeout(timers.current.t);
    clearInterval(timers.current.i);
  }, []);

  useEffect(() => stop, [stop]);

  return (
    <div className={`wd-kp${open ? ' open' : ''}`} aria-hidden={!open} inert={open ? undefined : true}>
      <div className="wd-kp-in" role="group" aria-label="Amount keypad">
        {KEYS.map((k, i) => (
          <button
            key={k}
            type="button"
            className={`wd-key${k === 'back' ? ' back' : k === '.' ? ' dot' : ''}`}
            style={{ '--k': i }}
            disabled={k === '.' && decimalOff}
            aria-label={k === 'back' ? 'Delete' : k === '.' ? 'Decimal point' : k}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.preventDefault();
              used.current = true;
              const el = e.currentTarget;
              el.classList.remove('hit');
              void el.offsetWidth;
              el.classList.add('hit');
              vibrate(k === 'back' ? 12 : 8);
              onKey(k);
              if (k === 'back') {
                stop();
                timers.current.t = setTimeout(() => {
                  timers.current.i = setInterval(() => {
                    vibrate(5);
                    onKey('back');
                  }, 70);
                }, 420);
              }
            }}
            onPointerUp={stop}
            onPointerLeave={stop}
            onPointerCancel={stop}
            onClick={() => {
              if (used.current) {
                used.current = false;
                return;
              }
              onKey(k);
            }}
            onAnimationEnd={(e) => e.currentTarget.classList.remove('hit')}
            onContextMenu={(e) => e.preventDefault()}
          >
            {k === 'back' ? (
              <span className="msvg" aria-hidden="true" {...raw(MSVG.withdraw[8])} />
            ) : k}
          </button>
        ))}
      </div>
    </div>
  );
}

function WithdrawDone({ d, onHistory, onHome }) {
  const paid = d?.status === 'paid';
  const amount = Number(d?.amount) || 0;
  const fee = Number(d?.fee) || 0;
  const net = Number(d?.net) || 0;
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return undefined;
    const timer = setTimeout(() => onHistory(), 5200);
    return () => clearTimeout(timer);
  }, [auto, onHistory]);

  const channelLabel = d?.bank
    || (isBankWallet(d) ? 'Bank account' : CH_LABEL[d?.channel] || d?.channel || 'Payout wallet');
  const account = d?.account_number ? ` ${maskAccount(d.account_number)}` : '';
  const holder = d?.account_name ? ` · ${d.account_name}` : '';
  const to = `${channelLabel}${account}${holder}`;

  return (
    <div className="dash pw wd-page wd-done-page">
      <div className="wd-done" role="status" onPointerDown={() => setAuto(false)}>
        <div className="wd-burst" aria-hidden="true">
          {Array.from({ length: 12 }, (_, n) => (
            <i key={n} style={{ '--r': `${30 * n}deg`, '--d': `${(n % 3) * 40}ms` }} />
          ))}
        </div>
        <svg className="wd-done-ic" viewBox="0 0 96 96" aria-hidden="true">
          <defs>
            <linearGradient id="wd-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#3BB6FF" />
              <stop offset="1" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="48" r="44" className="bg" />
          <circle cx="48" cy="48" r="44" className="ring" stroke="url(#wd-g)" />
          <path d="M30 49.5l12 12L67 36" className="tick" />
        </svg>
        <h1>{paid ? 'Withdrawal sent' : 'Withdrawal requested'}</h1>
        <p className="wd-done-sub">You will receive</p>
        <b className="wd-done-amt">{peso(net)}</b>
        <div className="wd-done-rows">
          <span>Amount</span>
          <b>{peso(amount)}</b>
          <span>Fee</span>
          <b>{fee > 0 ? `− ${peso(fee)}` : 'No fee'}</b>
          <span>To</span>
          <b>{to}</b>
          <span>Status</span>
          <b className="st">{paid ? 'Sent' : 'Waiting for approval'}</b>
        </div>
        <p className="wd-done-note">
          {paid
            ? "It's on its way to your account."
            : "Your money is held until it is sent. If it can't be sent, it returns to your wallet."}
        </p>
        <button type="button" className={`pw-cta wd-done-go${auto ? ' auto' : ''}`} onClick={onHistory}>
          See withdrawal history
        </button>
        <button type="button" className="wd-done-home" onClick={onHome}>
          Back to home
        </button>
      </div>
    </div>
  );
}

export default function WithdrawMobile() {
  const router = useRouter();
  const { data, loading, error, reload } = useApi('/api/withdrawals');

  const [amount, setAmount] = useState('');
  const [walletKind, setWalletKind] = useState('ewallet');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(null);
  const [keypadOpen, setKeypadOpen] = useState(true);
  const [shaking, setShaking] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [amountFocused, setAmountFocused] = useState(false);

  const amountRef = useRef('');
  amountRef.current = amount;
  const inputRef = useRef(null);
  const amountCardRef = useRef(null);
  const dockRef = useRef(null);
  const scrollRaf = useRef(null);
  const shakeRaf = useRef(null);
  const shakeTimer = useRef(null);
  const walletInit = useRef(false);
  const mounted = useRef(true);

  const loaded = !!data;
  const wallets = data?.wallets || [];
  const settings = data?.settings || {};

  let activeKind = walletKind;
  if (!walletInit.current && loaded) {
    if (wallets.some((w) => w.kind === 'ewallet')) activeKind = 'ewallet';
    else if (wallets.some((w) => w.kind === 'bank')) activeKind = 'bank';
    else if (wallets[0]?.kind) activeKind = wallets[0].kind;
    else activeKind = 'ewallet';
  }

  const balance = Number(data?.balance) || 0;
  const minRaw = Number(settings.min_withdraw ?? 100);
  const min = Number.isFinite(minRaw) ? minRaw : 100;
  const maxRaw = Number(settings.max_withdraw ?? 50000);
  const max = Number.isFinite(maxRaw) && maxRaw > 0 ? maxRaw : 50000;
  const feePctRaw = Number(settings.withdraw_fee_pct ?? 0);
  const feePct = Number.isFinite(feePctRaw) ? feePctRaw : 0;
  const feeFlatRaw = Number(settings.withdraw_fee_flat ?? 0);
  const feeFlat = Number.isFinite(feeFlatRaw) ? feeFlatRaw : 0;
  const hasFee = feePct > 0 || feeFlat > 0;
  const feeLabel = !hasFee
    ? 'No fee'
    : [
        feePct > 0 ? `${feePct}%` : null,
        feeFlat > 0 ? peso(feeFlat, { decimals: feeFlat % 1 ? 2 : 0 }) : null,
      ].filter(Boolean).join(' + ');

  const autoLimitRaw = Number(settings.auto_approve_limit ?? 0);
  const autoLimit = Number.isFinite(autoLimitRaw) ? autoLimitRaw : 0;

  const locked = !!data?.withdraw_locked;
  const maintenance = !!(settings.withdraw_locked_all || settings.payout_maintenance);
  const active = !!data?.has_active;
  const hasGate = loaded && (data?.withdrawable != null || data?.locked_amount != null);
  const withdrawableNow = hasGate
    ? Math.min(balance, Math.max(0, Number(data?.withdrawable ?? balance) || 0))
    : balance;
  const lockedAmount = hasGate ? Math.max(0, Number(data?.locked_amount || 0) || 0) : 0;
  const maxCap = Math.min(max, withdrawableNow);
  const selected = wallets.find((w) => w.kind === activeKind) || null;

  const amt = Number(String(amount).replace(/[^\d]/g, '')) || 0;
  const whole = Math.abs(amt - Math.round(amt)) <= 0.0001;
  const fee = amt > 0 ? Math.round((feeFlat + (amt * feePct) / 100) * 100) / 100 : 0;
  const net = Math.max(0, Math.round((amt - fee) * 100) / 100);

  const overMax = amt > max;
  const overBalance = amt > balance;
  const overWithdrawable = hasGate && amt > withdrawableNow && amt <= balance;
  const belowMin = amt > 0 && amt < min;

  const validAmount = amt > 0 && whole && amt >= min && amt <= max && amt <= balance && (!hasGate || amt <= withdrawableNow);
  const canSubmit = loaded && !locked && !maintenance && !active && !!selected && validAmount;

  let ctaText;
  if (!loaded) ctaText = 'Loading…';
  else if (locked) ctaText = 'Withdrawals on hold';
  else if (maintenance) ctaText = 'Payouts under maintenance';
  else if (active) ctaText = 'A withdrawal is in progress';
  else if (!selected) ctaText = 'Add a payout wallet first';
  else if (amt <= 0) ctaText = 'Enter an amount';
  else if (!whole) ctaText = 'Whole pesos only';
  else if (amt < min) ctaText = `Minimum ${peso(min, { decimals: 0 })}`;
  else if (amt > max) ctaText = `Maximum ${peso(max, { decimals: 0 })}`;
  else if (amt > balance) ctaText = 'Not enough in wallet';
  else if (hasGate && amt > withdrawableNow) ctaText = `Withdrawable ${peso(Math.floor(withdrawableNow), { decimals: 0 })} only`;
  else ctaText = 'Withdraw now';

  const feeHelp = hasFee ? `${feeLabel} fee` : 'No fee';
  const helpText = `Min ${peso(min, { decimals: 0 })} · Max ${peso(max, { decimals: 0 })} · ${feeHelp} · whole pesos`;

  const presets = useMemo(
    () => [min > 0 ? min : 100, ...PRESET_VALUES.filter((v) => v > min && v <= max)].slice(0, 4),
    [min, max]
  );

  const statusChips = loaded
    ? [
        { ok: true, info: true, label: 'Requests open 24/7' },
        ...(autoLimit > 0
          ? [{ ok: true, info: true, label: `Up to ${peso(autoLimit, { decimals: 0 })} sent right away` }]
          : []),
        { ok: !!selected, label: selected ? 'Payout wallet set' : 'No payout wallet' },
        ...(hasGate
          ? (lockedAmount > 0
              ? [{ ok: false, label: 'Welcome bonus locked' }]
              : [{ ok: true, label: 'No turnover requirement' }])
          : []),
        { ok: !active, label: active ? '1 withdrawal in progress' : 'No withdrawal in progress' },
        {
          ok: !maintenance && !locked,
          label: maintenance ? 'Payouts under maintenance' : locked ? 'Account on hold' : 'Account in good standing',
        },
        {
          ok: balance >= min,
          label: `Wallet ${balance >= min ? '≥' : '<'} ${peso(min, { decimals: 0 })}`,
        },
      ]
    : [];

  const showError = !!(error && !data);
  const showDock = !success && !showError;

  const goHistory = useCallback(() => router.push('/app/withdraw/history'), [router]);
  const goHome = useCallback(() => router.push('/app'), [router]);

  const triggerShake = useCallback(() => {
    vibrate(24);
    if (reducedMotion()) return;
    cancelAnimationFrame(shakeRaf.current);
    setShaking(false);
    shakeRaf.current = requestAnimationFrame(() => {
      shakeRaf.current = null;
      if (!mounted.current) return;
      setShaking(true);
      clearTimeout(shakeTimer.current);
      shakeTimer.current = setTimeout(() => {
        shakeTimer.current = null;
        if (mounted.current) setShaking(false);
      }, 420);
    });
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      cancelAnimationFrame(scrollRaf.current);
      cancelAnimationFrame(shakeRaf.current);
      scrollRaf.current = null;
      shakeRaf.current = null;
      clearTimeout(shakeTimer.current);
      shakeTimer.current = null;
    };
  }, []);

  useEffect(() => {
    if (!loaded || walletInit.current) return;
    walletInit.current = true;
    if (wallets.some((w) => w.kind === 'ewallet')) setWalletKind('ewallet');
    else if (wallets.some((w) => w.kind === 'bank')) setWalletKind('bank');
    else if (wallets[0]?.kind) setWalletKind(wallets[0].kind);
    else setWalletKind('ewallet');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, data]);

  useEffect(() => {
    if (!showDock) return undefined;
    const dock = dockRef.current;
    if (!dock) return undefined;
    const root = document.documentElement;
    const measure = () => {
      root.style.setProperty('--wd-dock', `${Math.ceil(dock.getBoundingClientRect().height)}px`);
    };
    measure();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(dock);
    }
    window.addEventListener('resize', measure);
    root.classList.add('wd-scrollpad');
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
      root.style.removeProperty('--wd-dock');
      root.classList.remove('wd-scrollpad');
    };
  }, [showDock]);

  function scrollToAmount() {
    cancelAnimationFrame(scrollRaf.current);
    scrollRaf.current = requestAnimationFrame(() => {
      scrollRaf.current = null;
      if (!mounted.current) return;
      const el = amountCardRef.current;
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      }
      inputRef.current?.focus({ preventScroll: true });
    });
  }

  function openKeypad() {
    if (!keypadOpen) setKeypadOpen(true);
    scrollToAmount();
  }

  function toggleKeypad() {
    if (keypadOpen) {
      setKeypadOpen(false);
      return;
    }
    setKeypadOpen(true);
    scrollToAmount();
  }

  function chooseKind(kind) {
    walletInit.current = true;
    setWalletKind(kind);
    setFormError('');
    vibrate(6);
  }

  const pressKey = useCallback(
    (key) => {
      if (key === '.') {
        triggerShake();
        return;
      }
      vibrate(key === 'back' ? 12 : 8);
      const cur = amountRef.current || '';
      let next = key === 'back' ? cur.slice(0, -1) : cur + key;
      next = next.replace(/[^\d]/g, '').slice(0, 9).replace(/^0+(?=\d)/, '');
      if (key !== 'back' && loaded && Number(next) > balance && Number(cur) <= balance) {
        triggerShake();
      }
      amountRef.current = next;
      setAmount(next);
      setFormError('');
    },
    [balance, loaded, triggerShake]
  );

  function handleInputChange(e) {
    const cur = amountRef.current || '';
    const next = e.target.value.replace(/[^\d]/g, '').slice(0, 9).replace(/^0+(?=\d)/, '');
    if (loaded && Number(next) > balance && Number(cur) <= balance) triggerShake();
    amountRef.current = next;
    setAmount(next);
    setFormError('');
  }

  function choosePreset(v) {
    if (!loaded || v > maxCap || v < min) return;
    vibrate(6);
    const next = String(v);
    amountRef.current = next;
    setAmount(next);
    setFormError('');
  }

  function chooseMax() {
    if (!loaded || maxCap <= 0) return;
    vibrate(6);
    const next = String(Math.floor(maxCap));
    amountRef.current = next;
    setAmount(next);
    setFormError('');
  }

  async function submit() {
    if (busy || !loaded) return;
    setFormError('');
    if (locked) {
      setFormError('Withdrawals on hold. Your account is under review — please contact support.');
      return;
    }
    if (maintenance) {
      setFormError('Payouts are under maintenance. Please try again shortly.');
      return;
    }
    if (active) {
      setFormError('A withdrawal is already in progress. Please wait for it to finish.');
      return;
    }
    if (!selected) {
      setFormError('Add a payout wallet first.');
      return;
    }
    if (amt <= 0) {
      triggerShake();
      setFormError('Enter an amount.');
      return;
    }
    if (!whole) {
      triggerShake();
      setFormError('Whole pesos only.');
      return;
    }
    if (amt < min) {
      setFormError(`Minimum withdrawal is ${peso(min, { decimals: 0 })}.`);
      return;
    }
    if (amt > max) {
      setFormError(`Maximum withdrawal is ${peso(max, { decimals: 0 })}.`);
      return;
    }
    if (amt > balance) {
      setFormError('Not enough in wallet.');
      return;
    }
    if (hasGate && amt > withdrawableNow) {
      setFormError(`You can withdraw up to ${peso(Math.floor(withdrawableNow), { decimals: 0 })} right now.`);
      return;
    }

    setBusy(true);
    try {
      const res = await api('/api/withdrawals', {
        method: 'POST',
        body: { amount: amt, walletKind: selected.kind },
      });
      if (!mounted.current) return;
      if (res.balance != null) publishBalance(res.balance);
      const wd = res.withdrawal;
      celebrate({ coins: true, count: 70 });
      toast(wd?.status === 'paid' ? 'Withdrawal paid!' : 'Withdrawal requested.');
      setSuccess(wd);
      setAmount('');
      amountRef.current = '';
      setKeypadOpen(false);
      setFormError('');
      await reload({ silent: true });
    } catch (err) {
      if (!mounted.current) return;
      setFormError(err?.message || 'Could not request the withdrawal.');
      triggerShake();
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  if (success) {
    return <WithdrawDone d={success} onHistory={goHistory} onHome={goHome} />;
  }

  const hasKindWallet = (kind) => wallets.some((w) => w.kind === kind);

  return (
    <div className={`dash pw wd-page${keypadOpen && showDock ? ' kp-open' : ''}`}>
      <header className="pw-head">
        <button
          type="button"
          className="pw-back"
          aria-label="Go back"
          onClick={() => (window.history.length > 1 ? router.back() : router.push('/app'))}
          {...raw(MSVG.withdraw[0])}
        />
        <h1>Withdrawal</h1>
      </header>

      {showError ? (
        <div className="wd-card" role="alert" style={{ display: 'grid', gap: 12, justifyItems: 'center', textAlign: 'center' }}>
          <p className="pw-err wd-err" style={{ width: '100%' }}>
            {error || 'Could not load withdrawals.'}
          </p>
          <button type="button" className="wd-pill" onClick={() => reload()}>Try again</button>
        </div>
      ) : (
        <>
          <div className="wd-grid">
            <div className="wd-col">
              <div className="wd-top pw-in" style={{ '--i': 0 }}>
                <span className="wd-wallet">
                  <i aria-hidden="true">₱</i>
                  <span>Wallet</span>
                  {loaded
                    ? <b>{peso(balance)}</b>
                    : <span className="pw-sk" style={{ width: 64, height: 16 }} />}
                </span>
                <Link href="/app/withdraw/history" className="wd-hist">
                  <span className="msvg" aria-hidden="true" {...raw(MSVG.withdraw[1])} />
                  Withdrawal history
                </Link>
              </div>

              {hasGate ? (
                <div className={`wd-gate pw-in${lockedAmount > 0 ? ' held' : ''}`} role="status" style={{ '--i': 1 }}>
                  <p className="wd-gate-now">Withdrawable now: <b>{peso(withdrawableNow)}</b></p>
                  {lockedAmount > 0 ? (
                    <p>Your welcome bonus ({peso(lockedAmount)}) can be withdrawn once you own a robot.</p>
                  ) : null}
                </div>
              ) : null}

              {loaded && active ? (
                <div className="wd-banner pw-in" role="status" style={{ '--i': 1 }}>
                  <span className="wd-banner-ic" aria-hidden="true"><span className="wd-ring" /></span>
                  <p>This withdrawal is being processed. Its amount stays on hold in the meantime and cannot be used; if it is unsuccessful, it returns to your available balance.</p>
                </div>
              ) : null}

              {loaded && maintenance ? (
                <div className="wd-banner bad pw-in" role="alert" style={{ '--i': 1 }}>
                  <p>Payouts are under maintenance. Please try again shortly.</p>
                </div>
              ) : null}

              {loaded && locked ? (
                <div className="wd-banner bad pw-in" role="alert" style={{ '--i': 1 }}>
                  <p>Withdrawals are on hold while we review your account. We'll update you within 72 hours.</p>
                </div>
              ) : null}

              <section className="wd-card pw-in" style={{ '--i': 2 }} aria-labelledby="wd-to">
                <div className="wd-card-h">
                  <h2 id="wd-to">Paid to</h2>
                  {loaded ? (
                    <div className="wd-seg" role="tablist" aria-label="Payout wallet" style={{ '--i': WALLET_KINDS.indexOf(activeKind) }}>
                      <span className="wd-seg-ind" aria-hidden="true" />
                      {WALLET_KINDS.map((kind) => (
                        <button
                          key={kind}
                          type="button"
                          role="tab"
                          aria-selected={activeKind === kind}
                          className={activeKind === kind ? 'on' : ''}
                          onClick={() => chooseKind(kind)}
                        >
                          {WALLET_TAB_LABEL[kind]}
                          {!hasKindWallet(kind) ? <em aria-label="not set">+</em> : null}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <Link href="/app/payout" className="wd-pill">Manage</Link>
                </div>

                {!loaded ? (
                  <div className="pw-sk" style={{ height: 66 }} />
                ) : selected ? (
                  <Link
                    href="/app/payout"
                    className="wd-to"
                    aria-label={`${walletLabel(selected)} ${maskAccount(selected.account_number)}, ${selected.account_name || ''}. Protected. Manage payout wallet`}
                  >
                    <WalletTile w={selected} />
                    <span className="wd-to-t">
                      <b>{walletLabel(selected)}</b>
                      <small>
                        <span className="wd-mono">{maskAccount(selected.account_number)}</span>
                        <span className="wd-sep">·</span>
                        <span className="wd-holder">{selected.account_name || ''}</span>
                      </small>
                    </span>
                    <span className="wd-prot">
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="5" y="10.5" width="14" height="10" rx="2.6" />
                        <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
                      </svg>
                      Protected
                    </span>
                  </Link>
                ) : (
                  <button type="button" className="wd-add" onClick={() => router.push('/app/payout')}>
                    <span className="wd-add-ic" aria-hidden="true">
                      <span className="msvg" {...raw(MSVG.withdraw[2])} />
                    </span>
                    <span className="wd-to-t">
                      <b>Add a payout wallet</b>
                      <small>
                        {activeKind === 'ewallet'
                          ? 'GCash, Maya or GoTyme, in your name'
                          : 'Choose your bank, in your name'}
                      </small>
                    </span>
                  </button>
                )}
              </section>

              <section
                ref={amountCardRef}
                className={`wd-card wd-amt-card pw-in${canSubmit ? ' valid' : ''}`}
                style={{ '--i': 3 }}
                aria-labelledby="wd-amt"
              >
                <div className="wd-card-h">
                  <h2 id="wd-amt">Withdrawal amount</h2>
                  <button
                    type="button"
                    className="wd-pill"
                    disabled={!loaded || maxCap <= 0}
                    onClick={chooseMax}
                  >
                    Max
                  </button>
                </div>
                <label
                  className={`wd-amt${(amountFocused || keypadOpen) ? ' focus' : ''}${overBalance ? ' over' : ''}${amt === 0 ? ' zero' : ''}${shaking ? ' shake' : ''}${canSubmit ? ' ok' : ''}`}
                  htmlFor="wd-in"
                  onClick={openKeypad}
                >
                  <span className="wd-peso">₱</span>
                  <span className="wd-digits" aria-hidden="true">
                    {formatDigits(amount).split('').map((ch, i) => (
                      <span key={`${i}-${ch}`} className={`wd-d${ch === ',' ? ' c' : ''}`}>
                        <i>{ch}</i>
                      </span>
                    ))}
                    <i className="wd-caret" />
                  </span>
                  <input
                    id="wd-in"
                    ref={inputRef}
                    className="wd-input"
                    autoComplete="off"
                    aria-label="Withdrawal amount in pesos"
                    value={amount}
                    inputMode={keypadOpen ? 'none' : 'numeric'}
                    readOnly={keypadOpen}
                    onFocus={() => setAmountFocused(true)}
                    onBlur={() => setAmountFocused(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        submit();
                        return;
                      }
                      if (!keypadOpen || e.ctrlKey || e.metaKey || e.altKey) return;
                      const k = e.key === 'Backspace' ? 'back' : /^[0-9]$/.test(e.key) ? e.key : null;
                      if (k) {
                        e.preventDefault();
                        pressKey(k);
                      }
                    }}
                    onChange={handleInputChange}
                  />
                </label>
                <div className="wd-live" aria-live="polite">
                  {loaded && amt > 0 ? (
                    overMax ? (
                      <p className="wd-net bad">Maximum {peso(max, { decimals: 0 })} per withdrawal</p>
                    ) : overBalance ? (
                      <p className="wd-net bad">Your wallet has {peso(balance)}</p>
                    ) : overWithdrawable ? (
                      <p className="wd-net bad">You can withdraw up to {peso(Math.floor(withdrawableNow), { decimals: 0 })} right now</p>
                    ) : belowMin ? (
                      <p className="wd-net warn">Minimum {peso(min, { decimals: 0 })}</p>
                    ) : (
                      <p className="wd-net">
                        You will receive <b>{peso(net)}</b>{' '}
                        <small>· fee {fee > 0 ? peso(fee) : 'none'}</small>
                      </p>
                    )
                  ) : (
                    <p className="wd-help">{loaded ? helpText : ' '}</p>
                  )}
                </div>
                <div className="wd-chips">
                  {presets.map((v, n) => (
                    <button
                      key={v}
                      type="button"
                      style={{ '--i': n }}
                      className={amt === v ? 'on' : ''}
                      disabled={!loaded || v > maxCap || v < min}
                      onClick={() => choosePreset(v)}
                    >
                      {peso(v, { decimals: 0 })}
                    </button>
                  ))}
                </div>
              </section>

              <section className="wd-status-wrap pw-in" style={{ '--i': 4 }} aria-label="Withdrawal checks">
                <div className="wd-status">
                  {loaded ? statusChips.map((chip, n) => (
                    <span
                      key={chip.label}
                      className={`wd-chip ${chip.info ? 'info' : chip.ok ? 'ok' : 'no'}`}
                      style={{ '--i': n }}
                    >
                      <i aria-hidden="true">
                        <span
                          className="msvg"
                          {...raw(chip.info ? MSVG.withdraw[3] : chip.ok ? MSVG.withdraw[5] : MSVG.withdraw[4])}
                        />
                      </i>
                      {chip.label}
                    </span>
                  )) : [0, 1, 2, 3].map((n) => (
                    <span
                      key={n}
                      className="pw-sk"
                      style={{ flex: 'none', width: 120 + (n % 2) * 30, height: 30, borderRadius: 999 }}
                    />
                  ))}
                </div>
              </section>
            </div>

            <div className="wd-col">
              <section className="wd-card wd-sum pw-in" style={{ '--i': 5 }} aria-label="Summary">
                <span>You withdraw</span>
                <b>{peso(amt)}</b>
                <span>{fee > 0 ? `Fee ${feeLabel}` : 'Fee'}</span>
                <b className="down">{fee > 0 ? `− ${peso(fee)}` : 'No fee'}</b>
                <span className="tot">You will receive</span>
                <b className="tot up">{peso(net)}</b>
              </section>

              <section className={`wd-card wd-rules pw-in${rulesOpen ? ' open' : ''}`} style={{ '--i': 6 }}>
                <button
                  type="button"
                  className="wd-rules-h"
                  aria-expanded={rulesOpen}
                  aria-controls="wd-rules-b"
                  onClick={() => setRulesOpen((v) => !v)}
                >
                  <span className="wd-rules-ic" aria-hidden="true">
                    <span className="msvg" {...raw(MSVG.withdraw[6])} />
                  </span>
                  <b>Withdrawal rules</b>
                  <span className="msvg" aria-hidden="true" {...raw(MSVG.withdraw[7])} />
                </button>
                <div className="wd-rules-b" id="wd-rules-b" hidden={!rulesOpen}>
                  <ol>
                    <li>
                      The minimum withdrawal is {peso(min, { decimals: 0 })} and the maximum is {peso(max, { decimals: 0 })} per withdrawal, up to your wallet balance.
                    </li>
                    <li>
                      {hasFee
                        ? `A ${feeLabel} fee is taken from the amount. You see what you will receive before you confirm.`
                        : 'No fee is taken from the amount. You see what you will receive before you confirm.'}
                    </li>
                    <li>
                      One withdrawal at a time. Wait for the current one to finish before asking for another.
                    </li>
                    <li>
                      {autoLimit > 0
                        ? `Withdrawals up to ${peso(autoLimit, { decimals: 0 })} are sent right away. Bigger ones are checked by our team first.`
                        : 'Every withdrawal is checked by our team before it is sent.'}
                    </li>
                    <li>
                      Money is sent only to a payout wallet you saved: one e-wallet (GCash, Maya or GoTyme) and one bank account.
                    </li>
                    <li>
                      While a withdrawal is being processed its amount is on hold. If it fails or is declined, it returns to your wallet.
                    </li>
                    {hasGate ? (
                      <li>
                        {lockedAmount > 0
                          ? 'The welcome bonus can be withdrawn once you own a robot. Everything else in your wallet can be withdrawn.'
                          : 'There is no turnover requirement. Your wallet balance can be withdrawn any time.'}
                      </li>
                    ) : null}
                  </ol>
                </div>
              </section>
            </div>
          </div>

          <div ref={dockRef} className="wd-dock m">
            <button
              type="button"
              className="wd-kp-handle"
              aria-label={keypadOpen ? 'Hide keypad' : 'Show keypad'}
              aria-expanded={keypadOpen}
              onClick={toggleKeypad}
            >
              <span aria-hidden="true" />
            </button>
            <Keypad open={keypadOpen} onKey={pressKey} decimalOff />
            {formError ? <p className="pw-err wd-err" role="alert">{formError}</p> : null}
            <button
              type="button"
              className={`pw-cta wd-go${canSubmit ? ' ready' : ''}`}
              disabled={!canSubmit || busy}
              onClick={submit}
            >
              {busy ? <span className="pw-spin" aria-hidden="true" /> : null}
              <span className="wd-go-t">{busy ? 'Sending request…' : ctaText}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
