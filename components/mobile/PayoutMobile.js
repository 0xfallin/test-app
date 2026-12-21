'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { useApi, api } from '../ui.js';
import { PH_BANKS } from '../../lib/catalog.js';
import {
  WALLET_KINDS,
  EWALLET_CHANNELS,
  CH_LABEL,
  kindLabel,
  channelLabel,
  stripNumber,
  formatFullAccount,
  maskNum,
  HOLDER_RE,
  normalizeSearch,
  copyText,
  SavedToast,
  WalletTile,
  Brand,
} from './payoutShared.js';

const HIDE_KEY = 'bota-pw-hide';
const BANK_MARQ = [
  { m: 'BPI', n: 'BPI', c: '#B11116' },
  { m: 'BDO', n: 'BDO', c: '#0033A0' },
  { m: 'M', n: 'MariBank', c: '#F26B1D' },
  { m: 'UB', n: 'UnionBank', c: '#E8590C' },
  { m: 'MB', n: 'Metrobank', c: '#1E4EA1' },
  { m: 'LB', n: 'LANDBANK', c: '#00843D' },
  { m: 'SB', n: 'Security Bank', c: '#0B8BD3' },
  { m: 'R', n: 'RCBC', c: '#0067B1' },
  { m: 'CB', n: 'China Bank', c: '#C8102E' },
  { m: 'PNB', n: 'PNB', c: '#003B71' },
  { m: 'T', n: 'Tonik', c: '#7C3AED' },
];

const Chevron = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
const IconCopy = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.6" />
    <path d="M15.5 8.5V6.6A2.1 2.1 0 0 0 13.4 4.5H6.6a2.1 2.1 0 0 0-2.1 2.1v6.8a2.1 2.1 0 0 0 2.1 2.1h1.9" />
  </svg>
);
const IconCheck = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" />
  </svg>
);
const IconEye = ({ off }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="2.8" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);
const IconPlus = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const IconSearch = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
);
const IconX = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
const IconSmallChevron = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

function CopyRow({ label, value, shown }) {
  const [done, setDone] = useState(false);
  const timer = useRef(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
    };
  }, []);
  return (
    <div className="pw-row">
      <span className="pw-row-t">
        <small>{label}</small>
        <b>{shown}</b>
      </span>
      <button
        type="button"
        className={`pw-copy${done ? ' done' : ''}`}
        aria-label={`Copy ${String(label).toLowerCase()}`}
        onClick={async () => {
          const ok = await copyText(value);
          if (!ok || !alive.current) return;
          setDone(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setDone(false), 1600);
        }}
      >
        {done ? <IconCheck /> : <IconCopy />}
        <span>{done ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}

function WalletCard({ w, i, hide, onHide, onChange, onRemove }) {
  const shown = hide ? maskNum(w.account_number) : formatFullAccount(w.account_number);
  const holder = w.account_name || '';
  return (
    <article className="pw-card pw-in" style={{ '--i': i }} aria-label={`${kindLabel(w.kind)} payout wallet`}>
      <div className={`pw-dark k-${w.kind}`}>
        <span className="pw-orb a" aria-hidden="true" />
        <span className="pw-orb b" aria-hidden="true" />
        <div className="pw-link">
          <span className="pw-bot">
            <Robot kind={w.kind === 'ewallet' ? 'sprout' : 'radar'} size={58} mood="happy" talk={false} />
          </span>
          <span className="pw-wire" aria-hidden="true"><i /></span>
          <WalletTile w={w} big />
        </div>
        <span className="pw-eyebrow">{kindLabel(w.kind)} · Payout wallet</span>
        <b className="pw-chan">{channelLabel(w)}</b>
        <span className="pw-num" key={shown}>{shown}</span>
        <div className="pw-dark-f">
          <span className="pw-holder">{holder}</span>
          <button type="button" className="pw-eye" onClick={onHide} aria-pressed={hide}>
            <IconEye off={!hide} />
            {hide ? 'Show details' : 'Hide details'}
          </button>
        </div>
      </div>
      <div className="pw-rows">
        <CopyRow label="Account number" value={w.account_number} shown={shown} />
        <CopyRow label="Account holder name" value={holder} shown={holder} />
        <div className="pw-acts">
          <button type="button" className="pw-act" onClick={onChange}>Change</button>
          <button type="button" className="pw-act danger" onClick={onRemove}>Remove</button>
        </div>
      </div>
    </article>
  );
}

function EmptyCard({ kind, i, onAdd }) {
  const isEw = kind === 'ewallet';
  const more = Math.max(0, PH_BANKS.length - 5);
  return (
    <button
      type="button"
      className={`pw-card pw-empty pw-in k-${kind}`}
      style={{ '--i': i }}
      onClick={onAdd}
      aria-label={isEw ? 'Add e-wallet: GCash, Maya or GoTyme' : `Add bank: BPI, BDO, MariBank and ${more} more`}
    >
      <span className="pw-tray" aria-hidden="true">
        {isEw ? (
          <span className="pw-tray-ew">
            {EWALLET_CHANNELS.map((ch, j) => (
              <span key={ch} className="pw-tile pw-brand" style={{ '--j': j }}>
                <img
                  className="pl-img"
                  src={`/brand/pay/${ch}.svg`}
                  alt={CH_LABEL[ch] || ch}
                  height={ch === 'gcash' ? 19 : ch === 'maya' ? 22 : 25}
                />
              </span>
            ))}
          </span>
        ) : (
          <span className="pw-marq">
            <span className="pw-marq-in">
              {[...BANK_MARQ, ...BANK_MARQ].map((b, j) => (
                <span key={j} className="pw-chip">
                  <i style={{ background: b.c }}>{b.m}</i>
                  {b.n}
                </span>
              ))}
            </span>
          </span>
        )}
      </span>
      <span className="pw-empty-f">
        <span className="pw-empty-t">
          <b>{isEw ? 'E-wallet' : 'Bank account'}</b>
          <small>
            {isEw ? 'GCash, Maya or GoTyme' : (
              <>
                BPI, BDO, MariBank <em className="pw-more">+{more} more</em>
              </>
            )}
          </small>
        </span>
        <span className="pw-add">
          <IconPlus />Add
        </span>
      </span>
    </button>
  );
}

function BankPicker({ value, onPick, onClose }) {
  const [query, setQuery] = useState('');
  const [closing, setClosing] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const banks = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return PH_BANKS;
    return PH_BANKS.filter((label) => normalizeSearch(label).includes(q));
  }, [query]);

  const finish = (fn) => {
    if (closing) return;
    setClosing(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(fn, 200);
  };

  return (
    <div
      className={`pw pw-scrim pw-bank-scrim${closing ? ' out' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) finish(onClose); }}
    >
      <div className="pw-sheet pw-bank" role="dialog" aria-modal="true" aria-labelledby="pw-bank-t">
        <div className="pw-bank-h">
          <h3 id="pw-bank-t">Choose a bank</h3>
          <button type="button" className="pw-x" onClick={() => finish(onClose)} aria-label="Close">
            <IconX />
          </button>
        </div>
        <label className="pw-search">
          <IconSearch />
          <input
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Search bank"
            aria-label="Search bank"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query ? (
            <button type="button" className="pw-search-x" aria-label="Clear search" onClick={() => setQuery('')}>
              <IconX />
            </button>
          ) : null}
        </label>
        <ul className="pw-bank-list" role="listbox" aria-label="Banks">
          {banks.map((label) => (
            <li key={label} role="option" aria-selected={value === label}>
              <button
                type="button"
                className={value === label ? 'on' : ''}
                onClick={() => finish(() => onPick(label))}
              >
                <span>{label}</span>
                {value === label ? <IconCheck /> : null}
              </button>
            </li>
          ))}
          {!banks.length ? (
            <li className="pw-bank-none">No bank matches “{query}”.</li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}

function PayoutSheet({ kind, current, onClose, onSaved }) {
  const isBank = kind === 'bank';
  const currentBank = isBank && current && (current.kind === 'bank' || current.channel === 'bank')
    ? (current.bank || '')
    : '';
  const [channel, setChannel] = useState(
    !isBank && current && current.channel && EWALLET_CHANNELS.includes(current.channel) ? current.channel : 'gcash'
  );
  const [bank, setBank] = useState(currentBank);
  const [bankPicker, setBankPicker] = useState(isBank && !currentBank);
  const [number, setNumber] = useState(isBank && !currentBank ? '' : (current?.account_number || ''));
  const [holder, setHolder] = useState(current?.account_name || '');
  const [touched, setTouched] = useState({ num: false, name: false });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [closing, setClosing] = useState(false);
  const inputRef = useRef(null);
  const closeTimer = useRef(null);
  const bankPickerRef = useRef(bankPicker);
  bankPickerRef.current = bankPicker;
  const bankRef = useRef(bank);
  bankRef.current = bank;

  const cleanNumber = stripNumber(number);
  const activeChannel = isBank ? 'bank' : channel;
  let numValid;
  if (isBank) numValid = !!bank && /^\d{6,16}$/.test(cleanNumber);
  else if (channel === 'gotyme') numValid = /^01\d{9,10}$/.test(cleanNumber);
  else numValid = /^09\d{9}$/.test(cleanNumber);
  const holderValid = HOLDER_RE.test(holder.trim());
  const normHolder = holder.trim().replace(/\s+/g, ' ');
  const sameKind = isBank
    ? !!current && (current.kind === 'bank' || current.channel === 'bank') && current.bank === bank
    : !!current && current.channel === channel;
  const same = !!current && sameKind
    && stripNumber(current.account_number) === cleanNumber
    && String(current.account_name || '') === normHolder;
  const selectedBank = bank;
  const bankName = selectedBank || 'Bank';

  const close = useCallback(() => {
    if (saving || closing) return;
    setClosing(true);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(onClose, 220);
  }, [saving, closing, onClose]);
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (bankPickerRef.current) {
        if (bankRef.current) setBankPicker(false);
        else closeRef.current();
      } else {
        closeRef.current();
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('pw-lock');
    const orig = document.querySelector('.etx-orig');
    if (orig) orig.classList.add('pw-lock');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('pw-lock');
      if (orig) orig.classList.remove('pw-lock');
    };
  }, []);

  useEffect(() => {
    if (bankPicker) return undefined;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 320);
    return () => clearTimeout(t);
  }, [bankPicker]);

  async function save() {
    setTouched({ num: true, name: true });
    if (!numValid || !holderValid || saving || (isBank && !bank)) return;
    setFormError('');
    setSaving(true);
    try {
      const res = await api('/api/payout-wallets', {
        method: 'POST',
        body: {
          kind,
          channel: isBank ? 'bank' : channel,
          bank: isBank ? bank : null,
          account_number: cleanNumber,
          account_name: normHolder,
        },
      });
      onSaved(res?.wallets);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not save the payout wallet.');
      setSaving(false);
    }
  }

  const pickerNode = bankPicker ? (
    <BankPicker
      value={bank}
      onPick={(value) => {
        setBank(value);
        setBankPicker(false);
        setFormError('');
      }}
      onClose={() => {
        if (bank) setBankPicker(false);
        else close();
      }}
    />
  ) : null;

  if (bankPicker && !bank) return pickerNode;

  return (
    <>
      <div
        className={`pw pw-scrim${closing ? ' out' : ''}`}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      >
        <div className="pw-sheet" role="dialog" aria-modal="true" aria-labelledby="pw-bind-t">
          <div className="pw-grab" aria-hidden="true" />
          <div className="pw-sheet-h">
            <div>
              <h3 id="pw-bind-t">
                {current
                  ? `Change ${kindLabel(kind).toLowerCase()}`
                  : isBank ? 'Add bank' : 'Add e-wallet'}
              </h3>
              <p>
                {isBank
                  ? 'Your bank account, in your own name.'
                  : 'GCash, Maya or GoTyme, in your own name.'}
              </p>
            </div>
            <button type="button" className="pw-x" onClick={close} aria-label="Close">
              <IconX />
            </button>
          </div>

          {!isBank ? (
            <div
              className="pw-chans"
              role="radiogroup"
              aria-label="Choose an e-wallet"
              style={{ '--n': EWALLET_CHANNELS.length, '--i': EWALLET_CHANNELS.indexOf(channel) }}
            >
              <span className="pw-chans-ind" aria-hidden="true" />
              {EWALLET_CHANNELS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  role="radio"
                  aria-checked={channel === ch}
                  className={channel === ch ? 'on' : ''}
                  onClick={() => setChannel(ch)}
                >
                  <Brand channel={ch} height={20} className={channel === ch ? '' : 'dark:[filter:brightness(0)_invert(1)]'} />
                  <span className="pw-sr">{CH_LABEL[ch]}</span>
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              className="pw-bank-pick"
              onClick={() => setBankPicker(true)}
              aria-label={`Bank: ${bankName}. Change bank`}
            >
              <span className="pw-tile bank">
                <svg className="pw-bankmark" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3.5 9.2 12 4.5l8.5 4.7" />
                  <path d="M4.5 9.5h15" />
                  <path d="M6.5 10v7M10 10v7M14 10v7M17.5 10v7" />
                  <path d="M4 19.5h16" />
                </svg>
              </span>
              <span className="pw-bank-pick-t">
                <small>Bank</small>
                <b>{bankName}</b>
              </span>
              <span className="pw-bank-pick-c">
                Change<IconSmallChevron />
              </span>
            </button>
          )}

          <label className={`pw-field${touched.num && !numValid ? ' bad' : ''}${numValid ? ' good' : ''}`}>
            <span>
              {isBank
                ? `Your ${bankName} account number`
                : channel === 'gcash'
                  ? 'Your GCash mobile number'
                  : channel === 'maya'
                    ? 'Your Maya mobile number'
                    : 'Your GoTyme account number'}
            </span>
            <input
              ref={inputRef}
              inputMode="numeric"
              autoComplete="off"
              placeholder={isBank ? 'Account number' : channel === 'gotyme' ? '01XXXXXXXXXX' : '09XXXXXXXXX'}
              value={number}
              onChange={(e) => {
                const next = e.target.value.replace(/[^0-9\s-]/g, '');
                if (stripNumber(next).length <= (isBank ? 16 : 12)) setNumber(next);
              }}
              onBlur={() => setTouched((t) => ({ ...t, num: true }))}
            />
            <i className="pw-ok" aria-hidden="true"><IconCheck /></i>
            {touched.num && !numValid ? (
              <small>
                {isBank
                  ? 'Numbers only, 6 to 16 digits.'
                  : channel === 'gotyme'
                    ? 'Starts with 01, up to 12 digits.'
                    : '11 digits, starting with 09.'}
              </small>
            ) : null}
          </label>

          <label className={`pw-field${touched.name && !holderValid ? ' bad' : ''}${holderValid ? ' good' : ''}`}>
            <span>Account holder name</span>
            <input
              autoComplete="name"
              placeholder="Juan Dela Cruz"
              value={holder}
              onChange={(e) => setHolder(e.target.value.slice(0, 60))}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            />
            <i className="pw-ok" aria-hidden="true"><IconCheck /></i>
            {touched.name && !holderValid ? (
              <small>As it appears on the account. Letters only.</small>
            ) : null}
          </label>

          <p className="pw-hint">
            Withdrawals go only to the wallets you save here. Double-check the number: money sent to a wrong account can't be pulled back.
          </p>
          {formError ? <p className="pw-err" role="alert">{formError}</p> : null}

          <button
            type="button"
            className="pw-cta"
            disabled={saving || same || (touched.num && !numValid) || (touched.name && !holderValid)}
            onClick={save}
          >
            {saving ? <span className="pw-spin" aria-hidden="true" /> : null}
            {saving ? 'Saving…' : same ? 'No changes' : 'Save payout wallet'}
          </button>
        </div>
      </div>
      {pickerNode}
    </>
  );
}

export default function PayoutMobile() {
  const router = useRouter();
  const { data, loading, error, reload, setData } = useApi('/api/payout-wallets');

  const [hide, setHide] = useState(false);
  const [sheet, setSheet] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');
  const [saved, setSaved] = useState('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    try {
      setHide(localStorage.getItem(HIDE_KEY) === '1');
    } catch {}
    return () => { mounted.current = false; };
  }, []);

  const wallets = data?.wallets || null;

  function toggleHide() {
    const next = !hide;
    setHide(next);
    try {
      localStorage.setItem(HIDE_KEY, next ? '1' : '0');
    } catch {}
  }

  function handleSaved(nextWallets) {
    setSheet(null);
    setSaved('Payout wallet saved');
    if (Array.isArray(nextWallets)) setData({ wallets: nextWallets });
    reload({ silent: true });
  }

  async function removeWallet() {
    if (!removeTarget || removing) return;
    setRemoving(true);
    setRemoveError('');
    try {
      const res = await api(`/api/payout-wallets?kind=${encodeURIComponent(removeTarget.kind)}`, { method: 'DELETE' });
      try {
        const nx = JSON.parse(localStorage.getItem('nx_payout') || 'null');
        if (nx?.account === removeTarget.account_number) localStorage.removeItem('nx_payout');
      } catch {}
      setRemoveTarget(null);
      setSaved('Payout wallet removed');
      if (Array.isArray(res?.wallets)) setData({ wallets: res.wallets });
      reload({ silent: true });
    } catch (e) {
      if (mounted.current) setRemoveError(e instanceof Error ? e.message : 'Could not remove it.');
    } finally {
      if (mounted.current) setRemoving(false);
    }
  }

  const showSkeleton = loading && !data && !error;

  return (
    <div className="dash pw pw-page">
      <header className="pw-head">
        <button
          type="button"
          className="pw-back"
          aria-label="Go back"
          onClick={() => (window.history.length > 1 ? router.back() : router.push('/app/account'))}
        >
          <Chevron />
        </button>
        <div>
          <h1>Payout wallet</h1>
          <p>Your withdrawals are sent to this account.</p>
        </div>
      </header>

      {error ? <p className="pw-err" role="alert">{error}</p> : null}

      <div className="pw-grid">
        {showSkeleton ? WALLET_KINDS.map((kind) => (
          <div key={kind} className="pw-card pw-skc">
            <div className="pw-sk" style={{ height: 196, borderRadius: 22 }} />
            <div className="pw-sk" style={{ height: 18, width: '60%', margin: '16px 16px 8px' }} />
            <div className="pw-sk" style={{ height: 18, width: '40%', margin: '0 16px 16px' }} />
          </div>
        )) : WALLET_KINDS.map((kind, i) => {
          const wallet = wallets?.find((w) => w.kind === kind) || null;
          return wallet ? (
            <WalletCard
              key={kind}
              w={wallet}
              i={i}
              hide={hide}
              onHide={toggleHide}
              onChange={() => setSheet({ kind, current: wallet })}
              onRemove={() => { setRemoveError(''); setRemoveTarget(wallet); }}
            />
          ) : (
            <EmptyCard key={kind} kind={kind} i={i} onAdd={() => setSheet({ kind, current: null })} />
          );
        })}
      </div>

      <section className="pw-note pw-in" style={{ '--i': 3 }}>
        <span className="pw-note-ic" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.1-7.5 9.5-4.3-1.4-7.5-4.9-7.5-9.5V6z" />
            <path d="M8.8 12.2l2.2 2.2 4.4-4.6" />
          </svg>
        </span>
        <div>
          <b>Only to your own accounts</b>
          <p>
            You can keep one e-wallet (GCash, Maya or GoTyme) and one bank account. Every withdrawal goes to the one you choose on the withdrawal page. You can change or remove a wallet any time, except while a withdrawal to it is still being processed.
          </p>
        </div>
      </section>

      {sheet ? (
        <PayoutSheet
          kind={sheet.kind}
          current={sheet.current}
          onClose={() => setSheet(null)}
          onSaved={handleSaved}
        />
      ) : null}

      {removeTarget ? (
        <div
          className="pw pw-scrim"
          onClick={(e) => { if (e.target === e.currentTarget && !removing) setRemoveTarget(null); }}
        >
          <div className="pw-sheet pw-confirm" role="alertdialog" aria-modal="true" aria-labelledby="pw-rm-t">
            <div className="pw-grab" aria-hidden="true" />
            <span className="pw-confirm-ic" aria-hidden="true">
              <WalletTile w={removeTarget} big />
              <i>−</i>
            </span>
            <h3 id="pw-rm-t">Remove this {kindLabel(removeTarget.kind).toLowerCase()}?</h3>
            <p>
              {channelLabel(removeTarget)} {maskNum(removeTarget.account_number)} · {removeTarget.account_name}. You can add a new one right after.
            </p>
            {removeError ? <p className="pw-err" role="alert">{removeError}</p> : null}
            <div className="pw-confirm-b">
              <button type="button" className="pw-cta ghost" onClick={() => setRemoveTarget(null)} disabled={removing}>
                Keep it
              </button>
              <button type="button" className="pw-cta danger" onClick={removeWallet} disabled={removing}>
                {removing ? <span className="pw-spin" aria-hidden="true" /> : null}
                {removing ? 'Removing…' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {saved ? <SavedToast text={saved} onDone={() => setSaved('')} /> : null}
    </div>
  );
}
