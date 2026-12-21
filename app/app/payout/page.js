'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import { useApi, api, toast, ErrorBox, PageHead, Modal, Spinner, Segmented } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { maskAccount } from '../../../lib/format.js';
import { PH_BANKS } from '../../../lib/catalog.js';
import useIsMobile from '../../../components/useIsMobile.js';
import PayoutMobile from '../../../components/mobile/PayoutMobile.js';

const EWALLETS = [
  { id: 'gcash', label: 'GCash', placeholder: '09XXXXXXXXX', hint: '11-digit mobile number starting with 09' },
  { id: 'maya', label: 'Maya', placeholder: '09XXXXXXXXX', hint: '11-digit mobile number starting with 09' },
  { id: 'gotyme', label: 'GoTyme', placeholder: '01XXXXXXXXX', hint: 'GoTyme account number starting with 01' },
];

const PAY_BRANDS = [
  { id: 'gcash', label: 'GCash', sub: 'E-wallet' },
  { id: 'maya', label: 'Maya', sub: 'E-wallet' },
  { id: 'gotyme', label: 'GoTyme', sub: 'Digital bank' },
  { id: 'qrph', label: 'QR Ph', sub: 'Scan to pay' },
  { id: 'bank', label: 'Bank transfer', sub: 'InstaPay / PESONet', icon: 'bank' },
];

const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_PRIMARY = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!`;
const BTN_PRIMARY_SM = `${BTN_PRIMARY} ${BTN_SM}`;
const BTN_SOFT = `${BTN_BASE} text-[color:var(--ap-violet)]! dark:text-[#ECD4C8]! bg-[var(--ap-violet-soft)]! [border-color:transparent]!`;
const BTN_SOFT_SM = `${BTN_SOFT} ${BTN_SM}`;
const BTN_DANGER = `${BTN_BASE} text-[color:var(--ap-red)]! bg-[var(--ap-red-soft)]! border-[color:color-mix(in_srgb,var(--ap-red)_20%,transparent)]!`;
const BTN_DANGER_SM = `${BTN_DANGER} ${BTN_SM}`;
const BTN_GHOST = `${BTN_BASE} bg-transparent!`;

const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_SLATE = `${CHIP} bg-[var(--ap-slate-soft)] text-muted`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const CHIP_VIOLET = `${CHIP} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]`;
const CHIP_DOT = `before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current`;

const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_LG = `${CARD} p-[24px] max-[560px]:p-[16px]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;

const BANNER = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_INFO = `${BANNER} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;
const BANNER_WARN = `${BANNER} bg-[var(--ap-gold-soft)] text-[color:color-mix(in_srgb,var(--ap-gold)_78%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-gold)_25%,transparent)]`;
const BANNER_BAD = `${BANNER} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]`;

const GRID_TWO = `grid gap-4 grid-cols-2 max-[960px]:grid-cols-1`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const MONO = `font-mono tabular-nums`;

const PAYOUT_CARD = `flex items-center gap-[11px] flex-wrap p-3 rounded-2xl border border-line bg-[color:color-mix(in_srgb,var(--ap-ink)_3%,var(--surface,#fff))] [animation:ap-card-in_.45s_cubic-bezier(.16,1,.3,1)_both]`;
const PAYOUT_IC = `w-11 h-11 rounded-[14px] flex-none grid place-items-center bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`;
const PAYOUT_IC_FLOAT = `${PAYOUT_IC} [animation:ap-float-soft_3s_ease-in-out_infinite]`;
const PAYOUT_TX = `flex-1 min-w-0 flex flex-col gap-px [&_b]:text-[13.5px] [&_b]:font-[700] [&_small]:text-[11px] [&_small]:text-muted`;
const PAYOUT_TX_MONO = `font-mono tabular-nums text-[11.5px] text-muted mt-[2px]`;
const PAYOUT_ACTS = `flex items-center gap-[6px] flex-wrap`;
const PAYOUT_EMPTY = `flex flex-col items-center text-center gap-2 px-[14px] py-[22px] rounded-[18px] border-[1.5px] border-dashed border-[color:color-mix(in_srgb,var(--ap-violet)_32%,var(--ap-border))] bg-[color:color-mix(in_srgb,var(--ap-ink)_2.5%,transparent)] [&_b]:text-[14px] [&_b]:font-[700]`;
const PAYOUT_CHIPS = `flex items-center gap-[6px] flex-wrap mt-3 pt-3 border-t border-dashed border-line`;

const PAYBRANDS = `group relative overflow-hidden py-[14px] px-0 mb-4 rounded-[22px] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,#C3562E_8%,var(--surface,#fff)))] border border-[color-mix(in_srgb,var(--ap-violet)_14%,transparent)] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] [-webkit-mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]`;
const PAYBRANDS_TRACK = `flex items-center gap-3 w-max [animation:ap-marquee_24s_linear_infinite] group-hover:[animation-play-state:paused]`;
const PAYBRAND = `inline-flex items-center gap-2 pt-[6px] pr-[14px] pb-[6px] pl-[6px] rounded-full bg-[var(--surface,#fff)] border border-[color:color-mix(in_srgb,var(--ap-ink)_8%,transparent)] shadow-sm text-[12px] font-[700] whitespace-nowrap [&_small]:block [&_small]:text-[9.5px] [&_small]:font-[600] [&_small]:text-muted`;
const PAYBRAND_IC = `w-[38px] h-[38px] rounded-full grid place-items-center bg-white border border-[#F5EDE6] overflow-hidden flex-none [&_img]:w-[26px] [&_img]:h-[26px] [&_img]:object-contain`;
const PAYBRAND_IC_BANK = `${PAYBRAND_IC} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] border-transparent`;

const FORM_STACK = `flex flex-col gap-[14px]`;
const FIELD = `flex flex-col gap-[6px] min-w-0 [&>label]:flex [&>label]:items-center [&>label]:justify-between [&>label]:gap-[8px] [&>label]:text-[12px] [&>label]:font-[700] [&>label]:text-muted [&>label]:tracking-[.01em]`;
const INPUT = `w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-dim placeholder:font-[450] focus:outline-none focus:border-[color:var(--ap-violet)] focus:shadow-[0_0_0_3px_var(--ap-violet-soft)]`;
const INPUT_MONO = `${INPUT} font-mono tabular-nums`;
const SELECT = `${INPUT} appearance-none pr-9 [background-image:linear-gradient(45deg,transparent_50%,var(--ap-muted)_50%),linear-gradient(135deg,var(--ap-muted)_50%,transparent_50%)] [background-position:calc(100%-18px)_20px,calc(100%-13px)_20px] [background-size:5px_5px,5px_5px] [background-repeat:no-repeat]`;
const HINT = `text-[11.5px] text-muted leading-[1.45]`;

function WalletRow({ wallet, onEdit, onRemove, removing }) {
  const isBank = wallet.kind === 'bank';
  return (
    <div className={PAYOUT_CARD}>
      <span className={PAYOUT_IC}>
        <Icon name={isBank ? 'bank' : 'phone'} size={22} />
      </span>
      <div className={PAYOUT_TX}>
        <b>{isBank ? (wallet.bank || 'Bank account') : (EWALLETS.find((e) => e.id === wallet.channel)?.label || wallet.channel)}</b>
        <small>{isBank ? 'Bank account' : 'E-wallet'} · {wallet.account_name}</small>
        <span className={PAYOUT_TX_MONO}>{maskAccount(wallet.account_number)}</span>
      </div>
      <div className={PAYOUT_ACTS}>
        <span className={`${CHIP_OK} ${CHIP_DOT}`}>Active</span>
        <button type="button" className={BTN_SOFT_SM} onClick={() => onEdit(wallet.kind)}><Icon name="edit" size={14} /> Edit</button>
        <button type="button" className={BTN_DANGER_SM} onClick={() => onRemove(wallet.kind)} disabled={removing}><Icon name="trash" size={14} /> Remove</button>
      </div>
    </div>
  );
}

function PayoutDesktop() {
  const { data, loading, error, reload, setData } = useApi('/api/payout-wallets');
  const [editing, setEditing] = useState(null); // 'ewallet' | 'bank' | null
  const [channel, setChannel] = useState('gcash');
  const [bank, setBank] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);

  const wallets = data?.wallets || [];
  const ewallet = wallets.find((w) => w.kind === 'ewallet') || null;
  const bankWallet = wallets.find((w) => w.kind === 'bank') || null;

  useEffect(() => {
    if (!editing) return;
    setFormError('');
    const existing = editing === 'ewallet' ? ewallet : bankWallet;
    if (existing) {
      setChannel(existing.channel || 'gcash');
      setBank(existing.bank || '');
      setAccountNumber(existing.account_number || '');
      setAccountName(existing.account_name || '');
    } else if (editing === 'ewallet') {
      setChannel('gcash'); setBank(''); setAccountNumber(''); setAccountName('');
    } else {
      setBank(''); setAccountNumber(''); setAccountName('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const selectedEw = EWALLETS.find((e) => e.id === channel) || EWALLETS[0];

  async function remove(kind) {
    if (removing) return;
    setRemoving(kind);
    try {
      const res = await api(`/api/payout-wallets?kind=${encodeURIComponent(kind)}`, { method: 'DELETE' });
      setData({ wallets: res.wallets || [] });
      toast('Payout wallet removed');
    } catch (err) {
      toast(err.message || 'Could not remove wallet.', 'error');
    } finally {
      setRemoving(null);
    }
  }

  async function save(e) {
    e.preventDefault();
    if (saving || !editing) return;
    setFormError('');
    if (!accountName.trim() || accountName.trim().length < 2) { setFormError('Enter the account holder name.'); return; }
    if (!accountNumber.trim()) { setFormError('Enter the account number.'); return; }
    if (editing === 'bank' && !bank) { setFormError('Choose your bank.'); return; }
    setSaving(true);
    try {
      const res = await api('/api/payout-wallets', {
        method: 'POST',
        body: {
          kind: editing, channel: editing === 'ewallet' ? channel : 'bank',
          bank: editing === 'bank' ? bank : null,
          account_number: accountNumber.replace(/[\s-]/g, ''),
          account_name: accountName.trim(),
        },
      });
      setData({ wallets: res.wallets || [] });
      toast(`${editing === 'bank' ? 'Bank account' : selectedEw.label + ' wallet'} saved`);
      setEditing(null);
    } catch (err) {
      setFormError(err.message || 'Could not save the payout wallet.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHead
        back={{ href: '/app/withdraw', label: 'Withdraw' }}
        icon="bank"
        eyebrow="Cash-out destinations"
        title="Payout wallets"
        sub="Save the e-wallet or bank account where you want to receive withdrawals. Withdrawals are sent to the wallet you choose on the Withdraw page."
        actions={<Link href="/app/withdraw" className={BTN_PRIMARY_SM}><Icon name="withdraw" size={15} /> Withdraw</Link>}
      />

      <div className={PAYBRANDS} aria-label="Supported payout destinations">
        <div className={PAYBRANDS_TRACK}>
          {[0, 1].map((copy) => (
            <span key={copy} className="inline-flex items-center gap-3" aria-hidden={copy === 1 ? 'true' : undefined}>
              {PAY_BRANDS.map((b) => (
                <span key={`${copy}-${b.id}`} className={PAYBRAND}>
                  <span className={b.icon ? PAYBRAND_IC_BANK : PAYBRAND_IC}>
                    {b.icon ? <Icon name={b.icon} size={18} /> : <img src={`/brand/pay/${b.id}.svg`} alt="" />}
                  </span>
                  <span><b>{b.label}</b><small>{b.sub}</small></span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className={`${BANNER_INFO} mb-4`}>
        <Icon name="shield" size={18} />
        <span>Double-check your account details. Make sure the account holder name matches your wallet or bank account — withdrawals sent to the wrong details may be declined.</span>
      </div>

      <div className={GRID_TWO}>
        <div className={CARD_LG}>
          <div className={CARD_H}>
            <h3><Icon name="phone" size={18} /> E-wallet</h3>
            {ewallet ? <span className={CHIP_OK}>Saved</span> : <span className={CHIP_SLATE}>Not set up</span>}
          </div>
          {ewallet ? (
            <WalletRow wallet={ewallet} onEdit={setEditing} onRemove={remove} removing={removing === 'ewallet'} />
          ) : (
            <div className={PAYOUT_EMPTY}>
              <span className={PAYOUT_IC_FLOAT}><Icon name="phone" size={24} /></span>
              <b>No e-wallet yet</b>
              <p className={MINI_NOTE}>Add GCash, Maya or GoTyme so payouts can reach you in minutes.</p>
              <button type="button" className={BTN_PRIMARY_SM} onClick={() => setEditing('ewallet')}><Icon name="plus" size={15} /> Add e-wallet</button>
            </div>
          )}
          <div className={PAYOUT_CHIPS}>
            {EWALLETS.map((e) => (
              <span key={e.id} className={ewallet?.channel === e.id ? CHIP_VIOLET : CHIP_SLATE}>{e.label}</span>
            ))}
          </div>
        </div>

        <div className={CARD_LG}>
          <div className={CARD_H}>
            <h3><Icon name="bank" size={18} /> Bank account</h3>
            {bankWallet ? <span className={CHIP_OK}>Saved</span> : <span className={CHIP_SLATE}>Not set up</span>}
          </div>
          {bankWallet ? (
            <WalletRow wallet={bankWallet} onEdit={setEditing} onRemove={remove} removing={removing === 'bank'} />
          ) : (
            <div className={PAYOUT_EMPTY}>
              <span className={PAYOUT_IC_FLOAT}><Icon name="bank" size={24} /></span>
              <b>No bank account yet</b>
              <p className={MINI_NOTE}>Link any Philippine bank account for larger withdrawals.</p>
              <button type="button" className={BTN_PRIMARY_SM} onClick={() => setEditing('bank')}><Icon name="plus" size={15} /> Add bank account</button>
            </div>
          )}
          <div className={PAYOUT_CHIPS}>
            <span className={CHIP_SLATE}>InstaPay / PESONet</span>
            <span className={CHIP_SLATE}>Philippine banks</span>
          </div>
        </div>
      </div>

      <div className={`${BANNER_WARN} mt-4`}>
        <Icon name="info" size={18} />
        <span>You can only change or remove a payout wallet when you have no pending or processing withdrawal. One saved wallet per type — saving again replaces the old details.</span>
      </div>

      <Modal
        open={!!editing}
        onClose={() => { if (!saving) setEditing(null); }}
        title={editing === 'bank' ? 'Bank account details' : 'E-wallet details'}
        sub={editing === 'bank' ? 'Enter the Philippine bank account that should receive your payouts.' : 'Enter the mobile wallet that should receive your payouts.'}
      >
        <form onSubmit={save} noValidate className={FORM_STACK}>
          {editing === 'ewallet' ? (
            <>
              <div className={FIELD}>
                <label>E-wallet</label>
                <Segmented
                  ariaLabel="Choose e-wallet"
                  value={channel}
                  onChange={(v) => { setChannel(v); setFormError(''); }}
                  options={EWALLETS.map((e) => ({ id: e.id, label: e.label }))}
                />
              </div>
              <div className={FIELD}>
                <label htmlFor="pw-number">{selectedEw.label} number</label>
                <input id="pw-number" className={INPUT} inputMode="numeric" autoComplete="off" placeholder={selectedEw.placeholder} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 11))} />
                <span className={HINT}>{selectedEw.hint}</span>
              </div>
            </>
          ) : (
            <>
              <div className={FIELD}>
                <label htmlFor="pw-bank">Bank</label>
                <select id="pw-bank" className={SELECT} value={bank} onChange={(e) => { setBank(e.target.value); setFormError(''); }}>
                  <option value="">Choose your bank…</option>
                  {PH_BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className={FIELD}>
                <label htmlFor="pw-number">Account number</label>
                <input id="pw-number" className={INPUT_MONO} inputMode="numeric" autoComplete="off" placeholder="6–20 digits" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 20))} />
                <span className={HINT}>Digits only, no spaces or dashes.</span>
              </div>
            </>
          )}
          <div className={FIELD}>
            <label htmlFor="pw-name">Account holder name</label>
            <input id="pw-name" className={INPUT} autoComplete="name" placeholder="Full name on the account" value={accountName} onChange={(e) => setAccountName(e.target.value)} maxLength={80} />
            <span className={HINT}>Must match the name registered on the wallet or bank account.</span>
          </div>
          {formError ? <div className={BANNER_BAD}><Icon name="warning" size={17} /><span>{formError}</span></div> : null}
          <div className="flex gap-2 justify-end flex-wrap mt-[2px]">
            <button type="button" className={BTN_GHOST} onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY} disabled={saving}>{saving ? <Spinner label="Saving…" small /> : <><Icon name="check" size={16} /> Save payout wallet</>}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function PayoutPage() {
  const isMobile = useIsMobile();
  if (isMobile) return <PayoutMobile />;
  return <PayoutDesktop />;
}
