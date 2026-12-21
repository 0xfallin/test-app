'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Robot from '../Robot.js';
import { useApi, api, toast, publishBalance, celebrate, reducedMotion } from '../ui.js';
import { peso, fmtDateTime } from '../../lib/format.js';
import { PLAN_CATALOG, ROBOT_META } from '../../lib/catalog.js';
import { MSVG } from './msvgs.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];

const WALLETS = [
  {
    id: 'gcash',
    methods: [
      { ch: 'gcash', t: 'GCash checkout', d: 'Scan or tap to pay in your GCash app' },
      { ch: 'qrph', t: 'QR Ph', d: 'Scan the QR with any bank or e-wallet app that supports QR Ph' },
    ],
  },
  {
    id: 'maya',
    methods: [{ ch: 'maya', t: 'Maya checkout', d: 'Pay in your Maya app' }],
  },
  {
    id: 'gotyme',
    methods: [{ ch: 'gotyme', t: 'GoTyme checkout', d: 'Pay from your GoTyme Bank account' }],
  },
];

const WALLET_LABEL = { gcash: 'GCash', maya: 'Maya', gotyme: 'GoTyme' };
const WALLET_LOGO_H = { gcash: 17, maya: 20, gotyme: 22 };
const METHOD_LOGO_H = { gcash: 15, qrph: 14, maya: 15, gotyme: 14 };
const CHANNEL_LABEL = { gcash: 'GCash', qrph: 'QR Ph', maya: 'Maya', gotyme: 'GoTyme' };

const CHIPS = PLAN_CATALOG.slice(0, 6).map((p) => ({
  kind: p.kind,
  name: p.name,
  price: Number(p.min_amount),
  a: p.color_a,
  b: p.color_b,
}));

const STATUS_LABEL = { pending: 'Pending', credited: 'Paid', failed: 'Cancelled' };

function vibrate(ms = 8) {
  try {
    if ('vibrate' in navigator) navigator.vibrate(ms);
  } catch {}
}

function onlyAmount(value) {
  return String(value ?? '').replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').replace(/^(\d*\.\d{0,2}).*$/, '$1');
}

function formatDigits(value) {
  if (!value) return '0';
  const [whole, dec] = value.split('.');
  const n = (whole || '0').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return dec !== undefined ? `${n}.${dec}` : n;
}

function useAnimatedNumber(value, duration = 1000) {
  const [display, setDisplay] = useState(value);
  const ref = useRef(value);
  useEffect(() => {
    if (reducedMotion() || ref.current === value) {
      setDisplay(value);
      ref.current = value;
      return undefined;
    }
    const from = ref.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const next = from + (value - from) * (1 - Math.pow(1 - p, 3));
      setDisplay(next);
      ref.current = next;
      if (p < 1) raf = requestAnimationFrame(tick);
      else ref.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return display;
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4.5v4h4" />
      <path d="M12 8v4.2l2.8 1.8" />
    </svg>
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
    <div className={`tu-kp${open ? ' open' : ''}`} aria-hidden={!open} inert={open ? undefined : true}>
      <div className="tu-kp-in" role="group" aria-label="Amount keypad">
        {KEYS.map((k, i) => (
          <button
            key={k}
            type="button"
            className={`tu-key${k === 'back' ? ' back' : k === '.' ? ' dot' : ''}`}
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
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7z" />
                <path d="M12.5 9.5l5 5M17.5 9.5l-5 5" />
              </svg>
            ) : k}
          </button>
        ))}
      </div>
    </div>
  );
}

function DonePage({ amount, wallet, usable, ready, plans, focusPlan = null, onHome, onAgain, onHire }) {
  const shown = useAnimatedNumber(Number(amount) || 0, 1000);
  const affordable = useMemo(() => {
    const source = plans && plans.length ? plans : PLAN_CATALOG;
    return [...source].reverse().find((p) => Number(p.min_amount) <= usable) || null;
  }, [plans, usable]);
  const target = focusPlan && Number(usable) >= Number(focusPlan.min_amount) ? focusPlan : affordable;
  const meta = target ? ROBOT_META[target.kind] || ROBOT_META.nova : null;
  const daily = target ? Math.round(Number(target.min_amount) * Number(target.total_pct) / 100 / Number(target.days || 200)) : 0;

  return (
    <div className="dash pw tu-page tu-done-page">
      <div className="tu-done" role="status" aria-live="polite">
        <div className="tu-coinwrap" aria-hidden="true">
          <div className="tu-burst">
            {Array.from({ length: 16 }, (_, i) => (
              <i
                key={i}
                style={{
                  '--r': `${22.5 * i + (i % 2) * 8}deg`,
                  '--dist': `${92 + (i % 4) * 22}px`,
                  '--d': `${(i % 5) * 45}ms`,
                  '--s': 0.7 + (i % 3) * 0.2,
                }}
              >₱</i>
            ))}
          </div>
          <span className="tu-done-coin">₱</span>
        </div>
        <h1><b>{peso(shown)}</b> added to your wallet</h1>
        <p className="tu-done-sub">
          {ready ? (
            <>
              Wallet balance <b>{peso(wallet)}</b>
              {wallet > usable ? <> · usable for a robot <b>{peso(usable)}</b></> : null}
            </>
          ) : ' '}
        </p>
        {target && meta && ready ? (
          <div
            className="tu-enough tu-done-bot"
            style={{ '--ca': target.color_a || meta.a, '--cb': target.color_b || meta.b }}
          >
            <span className="tu-enough-bot" aria-hidden="true">
              <Robot kind={target.kind} size={52} mood="happy" talk={false} />
            </span>
            <p>
              <b>{target.name} is ready to activate</b>
              <small>{peso(target.min_amount, { decimals: 0 })} from your wallet · {peso(daily, { decimals: 0 })} a day for {target.days} days</small>
            </p>
          </div>
        ) : null}
        {target && ready ? (
          <button type="button" className="tu-go ready" onClick={() => onHire(target.kind)}>Activate {target.name} from wallet</button>
        ) : (
          <button type="button" className="tu-go ready" onClick={onHome}>Back to home</button>
        )}
        <div className="tu-done-links">
          {target && ready ? (
            <button type="button" onClick={onHome}>Back to home</button>
          ) : null}
          <button type="button" onClick={onAgain}>Top up again</button>
        </div>
      </div>
    </div>
  );
}

export default function TopupMobile() {
  const router = useRouter();
  const sp = useSearchParams();
  const planParam = sp.get('plan') || '';
  const amountParam = sp.get('amount') || '';

  const bots = useApi('/api/bots');
  const history = useApi('/api/pay/history');

  const apiPlans = bots.data?.plans || [];
  const plan = useMemo(
    () => (planParam ? apiPlans.find((p) => p.id === planParam || p.kind === planParam) || null : null),
    [apiPlans, planParam]
  );
  const settings = bots.data?.settings || {};
  const balance = Number(bots.data?.balance || 0);
  const ready = !!bots.data;

  const initialAmount = /^\d{1,6}(\.\d{1,2})?$/.test(amountParam) && Number(amountParam) >= 1 ? amountParam : '';
  const [amount, setAmount] = useState(initialAmount);
  const [wallet, setWallet] = useState('gcash');
  const [method, setMethod] = useState('gcash');
  const [keypadOpen, setKeypadOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [checkout, setCheckout] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState(null);
  const [loadError, setLoadError] = useState('');

  const rootRef = useRef(null);
  const dockRef = useRef(null);
  const amountRef = useRef(amount);
  const amountElRef = useRef(null);
  const prefilled = useRef(false);
  const replaceRef = useRef(!!initialAmount);

  amountRef.current = amount;

  useEffect(() => {
    if (plan && !prefilled.current && !amount) {
      prefilled.current = true;
      replaceRef.current = true;
      const shortfall = Math.max(0, Math.ceil(Number(plan.min_amount) - balance));
      setAmount(String(Math.max(shortfall, Number(settings.min_deposit ?? 100))));
    }
  }, [plan, amount, balance, settings.min_deposit]);

  useEffect(() => {
    if (bots.error && !bots.data) setLoadError(bots.error || 'Could not load the cashier.');
    else setLoadError('');
  }, [bots.error, bots.data]);

  const minAmt = Number(settings.min_deposit ?? 100);
  const maxAmt = Number(settings.max_deposit ?? 50000);
  const maxRef = useRef(maxAmt);
  maxRef.current = maxAmt;

  const amt = useMemo(() => {
    const n = Number(amount);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  }, [amount]);

  const valid = ready && amt > 0 && amt >= minAmt && amt <= maxAmt;
  const empty = amount === '';
  const afterTopup = balance + amt;

  const shake = useCallback(() => {
    const el = amountElRef.current;
    vibrate(24);
    if (!el || reducedMotion()) return;
    el.classList.remove('tu-shake');
    void el.offsetWidth;
    el.classList.add('tu-shake');
  }, []);

  const pressKey = useCallback((key) => {
    let cur = amountRef.current;
    let next;
    if (key === 'back') {
      replaceRef.current = false;
      next = cur.slice(0, -1);
    } else if (replaceRef.current) {
      replaceRef.current = false;
      next = key === '.' ? '0.' : key;
    } else if (key === '.') {
      if (cur.includes('.')) {
        shake();
        return;
      }
      next = (cur || '0') + '.';
    } else {
      next = cur === '0' ? key : cur + key;
    }
    const dec = next.split('.')[1];
    if (dec !== undefined && dec.length > 2) {
      shake();
      return;
    }
    if (Number(next) > maxRef.current) {
      shake();
      return;
    }
    amountRef.current = next;
    setAmount(next);
    setFormError('');
  }, [shake]);

  const startCheckout = useCallback(async () => {
    if (!valid || busy) {
      if (!valid) shake();
      return;
    }
    setFormError('');
    setBusy(true);
    try {
      const res = await api('/api/pay/deposit', {
        method: 'POST',
        body: { amount: amt, channel: method },
      });
      setResult(null);
      setCheckoutError('');
      setCheckout(res.deposit);
      history.reload({ silent: true });
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
    } catch (err) {
      setFormError(err.message || 'Could not start the payment.');
      shake();
    } finally {
      setBusy(false);
    }
  }, [valid, busy, shake, amt, method, history]);

  useEffect(() => {
    if (checkout || result) return undefined;
    const onKey = (e) => {
      const target = e.target;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        pressKey(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        pressKey('.');
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        pressKey('back');
      } else if (e.key === 'Enter') {
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) return;
        e.preventDefault();
        startCheckout();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pressKey, startCheckout, checkout, result]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const dock = dockRef.current;
    if (!root || !dock || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => {
      dock.style.setProperty('--tu-dock', `${Math.ceil(dock.getBoundingClientRect().height)}px`);
      root.style.setProperty('--tu-dock', `${Math.ceil(dock.getBoundingClientRect().height)}px`);
    });
    ro.observe(dock);
    return () => ro.disconnect();
  }, [ready, checkout, result, keypadOpen]);

  function chooseWallet(id) {
    setWallet(id);
    setMethod(WALLETS.find((w) => w.id === id).methods[0].ch);
    setFormError('');
    vibrate(6);
    setKeypadOpen(false);
  }

  function chooseMethod(ch) {
    setMethod(ch);
    setFormError('');
    vibrate(6);
  }

  async function confirmPayment() {
    if (!checkout || confirming) return;
    setConfirming(true);
    setCheckoutError('');
    try {
      const res = await api('/api/pay/status', {
        method: 'POST',
        body: { order_id: checkout.order_id, action: 'confirm' },
      });
      setResult({
        ...res,
        amount: Number(res.deposit?.amount ?? checkout.amount),
        channel: res.deposit?.channel || checkout.channel,
        wallet: res.balance != null ? Number(res.balance) : balance,
        usable: res.balance != null ? Number(res.balance) : balance,
      });
      setCheckout(null);
      if (res.balance != null) publishBalance(res.balance);
      history.reload({ silent: true });
      bots.reload({ silent: true });
      celebrate({ coins: true, count: 90 });
      toast('Top-up successful!');
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
    } catch (err) {
      setCheckoutError(err.message || 'Could not confirm the payment. Try again.');
    } finally {
      setConfirming(false);
    }
  }

  async function cancelPayment() {
    if (!checkout || confirming) return;
    setConfirming(true);
    setCheckoutError('');
    try {
      await api('/api/pay/status', {
        method: 'POST',
        body: { order_id: checkout.order_id, action: 'cancel' },
      });
      setCheckout(null);
      toast('Payment cancelled.');
      history.reload({ silent: true });
      bots.reload({ silent: true });
    } catch (err) {
      setCheckoutError(err.message || 'Could not cancel the payment.');
    } finally {
      setConfirming(false);
    }
  }

  function resumePayment(deposit) {
    setResult(null);
    setFormError('');
    setCheckoutError('');
    setCheckout(deposit);
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  }

  function again() {
    setResult(null);
    setFormError('');
    setCheckoutError('');
    setCheckout(null);
    setAmount('');
    prefilled.current = false;
    replaceRef.current = false;
    setKeypadOpen(true);
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  }

  if (result) {
    return (
      <DonePage
        amount={result.amount}
        wallet={result.wallet ?? balance}
        usable={result.usable ?? balance}
        ready={true}
        plans={apiPlans.length ? apiPlans : PLAN_CATALOG}
        focusPlan={plan || null}
        onHome={() => router.push('/app')}
        onAgain={again}
        onHire={(kind) => router.push(`/app/bots/${kind}`)}
      />
    );
  }

  if (checkout) {
    const channel = checkout.channel || 'gcash';
    const label = CHANNEL_LABEL[channel] || channel;
    return (
      <div className="dash pw tu-page tu-done-page">
        <div className="tu-done" role="status" aria-live="polite">
          <span className="tu-ring slow" aria-hidden="true" />
          <h1>Pay {peso(checkout.amount)} via {label}</h1>
          <p className="tu-done-sub">
            Scan or tap to pay in your {label} app, then tap “I have paid” below. This is a simulated checkout, and your wallet updates the moment payment is confirmed.
          </p>
          <button type="button" className="tu-go ready" onClick={confirmPayment} disabled={confirming}>
            {confirming ? <span className="tu-spin" aria-hidden="true" /> : null}
            {confirming ? 'Confirming payment…' : 'I have paid'}
          </button>
          <div className="tu-done-links">
            <button type="button" onClick={cancelPayment} disabled={confirming}>Cancel payment</button>
          </div>
          {checkoutError ? <p className="tu-err" role="alert">{checkoutError}</p> : null}
          <p className="tu-done-ref">Order <span>{checkout.order_id}</span></p>
        </div>
      </div>
    );
  }

  const walletGroup = WALLETS.find((w) => w.id === wallet) || WALLETS[0];
  const methods = walletGroup.methods;
  const formatAmount = amount;
  const pendingDeposits = (history.data?.deposits || []).filter((d) => d.status === 'pending');
  const ctaText = !ready
    ? 'Loading…'
    : amt === 0
      ? 'Enter an amount'
      : amt < minAmt
        ? `Minimum ${peso(minAmt, { decimals: 0 })}`
        : amt > maxAmt
          ? `Up to ${peso(maxAmt, { decimals: 0 })}`
          : '';

  let help;
  if (!ready) help = <span className="pw-sk" style={{ display: 'inline-block', width: 160, height: 12 }} />;
  else if (amt > 0 && amt < minAmt) help = `Minimum top-up is ${peso(minAmt, { decimals: 0 })}`;
  else help = `Between ${peso(minAmt, { decimals: 0 })} and ${peso(maxAmt, { decimals: 0 })}`;

  return (
    <div ref={rootRef} className={`dash pw tu-page${keypadOpen ? ' kp-open' : ''}`}>
      <header className="tu-head">
        <button
          type="button"
          className="pw-back tu-back"
          aria-label="Go back"
          onClick={() => (window.history.length > 1 ? router.back() : router.push('/app'))}
        >
          <BackIcon />
        </button>
        <h1>Top up</h1>
        <span className="tu-wallet">
          <i aria-hidden="true">₱</i>
          <span>Wallet</span>
          {ready ? <b>{peso(balance)}</b> : <span className="pw-sk" style={{ width: 62, height: 16 }} />}
        </span>
        <Link href="/app/activity?cat=topup" className="tu-hist" aria-label="Top-up history">
          <HistoryIcon />
          <span className="tu-hist-w">History</span>
        </Link>
      </header>

      <section className={`tu-card tu-amt-card pw-in${valid ? ' ok' : ''}`} style={{ '--i': 1 }} aria-labelledby="tu-amt-h">
        <div className="tu-card-h">
          <h2 id="tu-amt-h">Amount</h2>
          <span className="tu-card-r">
            {!empty ? (
              <button type="button" className="tu-pill" onClick={() => { prefilled.current = true; replaceRef.current = false; setAmount(''); setFormError(''); }}>Clear</button>
            ) : null}
            <button
              type="button"
              className="tu-pill tu-kp-tg"
              aria-expanded={keypadOpen}
              onClick={() => setKeypadOpen((v) => !v)}
            >
              {keypadOpen ? 'Hide keypad' : 'Keypad'}
            </button>
          </span>
        </div>
        <button
          ref={amountElRef}
          type="button"
          className={`tu-amt${empty ? ' zero' : ''}${valid ? ' ok' : ''}`}
          onClick={() => setKeypadOpen(true)}
          onAnimationEnd={(e) => e.currentTarget.classList.remove('tu-shake')}
          aria-label={`Amount ${empty ? 'empty' : peso(amt)}. Type with the keypad or your keyboard.`}
        >
          <span className="tu-peso" aria-hidden="true">₱</span>
          <span className="tu-digits" aria-hidden="true">
            {formatDigits(formatAmount).split('').map((ch, i) => (
              <span key={`${i}-${ch}`} className={ch === ',' ? 'c' : ''}>{ch}</span>
            ))}
            <i className="tu-caret" />
          </span>
        </button>
        <p className={`tu-help${amt > 0 && amt < minAmt ? ' warn' : ''}`} aria-live="polite">{help}</p>
        <div className="tu-chips" role="group" aria-label="Quick amounts: the bot prices">
          {CHIPS.map((chip, i) => (
            <button
              key={chip.kind}
              type="button"
              className={`tu-chip${amt === chip.price ? ' on' : ''}`}
              style={{ '--i': i, '--ca': chip.a, '--cb': chip.b }}
              disabled={chip.price > maxAmt}
              onClick={() => {
                replaceRef.current = false;
                setAmount(String(chip.price));
                setFormError('');
                vibrate(6);
              }}
              aria-label={`${peso(chip.price, { decimals: 0 })}, the price of ${chip.name}`}
            >
              <b>₱{chip.price.toLocaleString('en-PH')}</b>
            </button>
          ))}
        </div>
      </section>

      <section className="tu-card pw-in" style={{ '--i': 2 }} aria-labelledby="tu-pay-h">
        <h2 id="tu-pay-h" className="tu-eyebrow">Pay with</h2>
        <div className="tu-wallets" role="radiogroup" aria-label="Pay with">
          {WALLETS.map((w) => (
            <button
              key={w.id}
              type="button"
              role="radio"
              aria-checked={wallet === w.id}
              className={`tu-wl${wallet === w.id ? ' on' : ''}`}
              onClick={() => chooseWallet(w.id)}
            >
              <span className="tu-wl-av">
                <img className="pl-img" src={`/brand/pay/${w.id}.svg`} alt={WALLET_LABEL[w.id]} height={WALLET_LOGO_H[w.id]} />
              </span>
              <span className="tu-wl-t">{WALLET_LABEL[w.id]}</span>
              <span className="tu-tick" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.2 4.2L19 7" />
                </svg>
              </span>
            </button>
          ))}
        </div>
        <h2 className="tu-eyebrow tu-eyebrow-2">Choose your payment method</h2>
        <div className="tu-methods" role="radiogroup" aria-label="Choose your payment method">
          {methods.map((m, i) => (
            <button
              key={m.ch}
              type="button"
              role="radio"
              aria-checked={method === m.ch}
              className={`tu-m${method === m.ch ? ' on' : ''}`}
              style={{ '--i': i }}
              onClick={() => chooseMethod(m.ch)}
            >
              <span className="tu-m-logo">
                <img className="pl-img" src={`/brand/pay/${m.ch}.svg`} alt={CHANNEL_LABEL[m.ch]} height={METHOD_LOGO_H[m.ch]} />
              </span>
              <span className="tu-m-t">
                <b>{m.t}</b>
                <small>{m.d}</small>
                <em>No fee · added to your wallet once the payment is confirmed</em>
              </span>
              <span className="tu-radio" aria-hidden="true"><i /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="tu-card tu-sum pw-in" style={{ '--i': 3 }} aria-label="Summary">
        <span>You pay</span>
        <b>{peso(amt)}</b>
        <span>Cash-in fee</span>
        <b>{peso(0)}</b>
        <span className="tot">Wallet after top-up</span>
        <b className="tot">{ready ? peso(afterTopup) : '—'}</b>
      </section>

      {pendingDeposits.length ? (
        <section className="tu-card pw-in" style={{ '--i': 5 }} aria-labelledby="tu-pend-h">
          <div className="tu-card-h">
            <h2 id="tu-pend-h">Pending top-ups</h2>
            <span className="tu-card-r">{pendingDeposits.length}</span>
          </div>
          <div>
            {pendingDeposits.map((d) => (
              <div
                key={d.id}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0 0', marginTop: 10, borderTop: '1px solid var(--pw-line)' }}
              >
                <span style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ display: 'block', fontSize: 14, fontWeight: 800, color: 'var(--pw-ink)' }}>
                    {peso(d.amount)} · {CHANNEL_LABEL[d.channel] || d.channel}
                  </b>
                  <small style={{ display: 'block', marginTop: 2, fontSize: 11.5, color: 'var(--pw-sub)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {d.robot_kind ? `${ROBOT_META[d.robot_kind]?.name || d.robot_kind} robot` : 'Wallet top-up'} · {fmtDateTime(d.created_at)} · {d.order_id}
                  </small>
                </span>
                <button type="button" className="tu-pill" onClick={() => resumePayment(d)}>Resume</button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <p className="tu-note pw-in" style={{ '--i': 5 }}>
        Top-ups go to your wallet only. Activate any bot from your wallet whenever you’re ready.
      </p>

      {loadError ? (
        <div className="tu-card" role="alert" style={{ textAlign: 'center' }}>
          <p className="tu-err" style={{ marginBottom: 10 }}>{loadError}</p>
          <button type="button" className="tu-pill" onClick={() => bots.reload()}>Try again</button>
        </div>
      ) : null}

      <div ref={dockRef} className={`tu-dock${keypadOpen ? ' open' : ''}`}>
        <button
          type="button"
          className="tu-handle"
          aria-label={keypadOpen ? 'Hide keypad' : 'Show keypad'}
          aria-expanded={keypadOpen}
          onClick={() => setKeypadOpen((v) => !v)}
        >
          <span />
        </button>
        <Keypad open={keypadOpen} onKey={pressKey} decimalOff={amount.includes('.')} />
        {formError ? <p className="tu-err" role="alert">{formError}</p> : null}
        <button type="button" className={`tu-go${valid ? ' ready' : ''}`} disabled={!valid || busy} onClick={startCheckout}>
          {busy ? <span className="tu-spin" aria-hidden="true" /> : null}
          {busy ? 'Preparing checkout…' : ctaText || (
            <>Top up now <small>· {peso(amt, amt % 1 ? 2 : 0)}</small></>
          )}
        </button>
      </div>
    </div>
  );
}
