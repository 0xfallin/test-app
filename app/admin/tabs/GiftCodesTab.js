'use client';

import { useState } from 'react';
import Icon from '../../../components/icons.js';
import { Spinner, EmptyState, Modal, CopyButton, Segmented } from '../../../components/ui.js';
import { peso, fmtDate, fmtDateTime } from '../../../lib/format.js';
import { cn } from '../../../lib/utils.js';

const EMPTY_FORM = { code: '', amount: '', max_uses: '1', expires_at: '', note: '' };

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_PRIMARY = 'border-transparent text-[#1A110B] dark:text-[#150D09] bg-[image:var(--ap-grad)] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:-translate-y-px hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';
const BTN_GHOST = 'border-line bg-transparent text-ink hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]';
const BTN_DANGER = 'border-[color-mix(in_srgb,var(--ap-red)_20%,transparent)] bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] hover:-translate-y-px';
const BTN_DANGER_SOLID = 'border-transparent text-white bg-[linear-gradient(135deg,#E87070,#E05B5B)] hover:-translate-y-px';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';
const BTN_ROW_SM = 'h-[30px] px-[10px] text-[11.5px] gap-[5px]';
const BTN_ICON_SM = 'w-[34px] px-0';

const CARD = 'relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] [box-shadow:var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';
const CARD_LG = 'p-6 [@media(max-width:560px)]:p-4';
const CARD_TINT = 'bg-[image:linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]';
const CARD_H = 'flex items-center justify-between gap-[10px] mb-[14px]';
const CARD_H_H3 = 'text-[15.5px] font-[720] tracking-[-.02em] flex items-center gap-[7px] [&_svg]:text-[var(--ap-violet)]';

const CHIP = 'inline-flex items-center gap-[5px] h-6 px-[9px] rounded-full text-[11px] font-bold tracking-[.01em] whitespace-nowrap bg-[var(--ap-slate-soft)] text-muted border border-transparent';
const CHIP_TONE = {
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  warn: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  bad: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  slate: '',
};
const CHIP_DOT = "before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current";
const CHIP_TABLE = 'h-[22px] text-[10.5px]';

const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const HEAD = 'flex items-end justify-between gap-[14px] flex-wrap mb-[18px] [@media(max-width:720px)]:items-start';
const HEAD_ACTS = 'flex items-center gap-[6px] flex-wrap [@media(max-width:720px)]:w-full';

const FORM_STACK = 'flex flex-col gap-[14px]';
const FIELD_ROW = 'grid grid-cols-2 gap-3 [@media(max-width:560px)]:grid-cols-1';
const FIELD = 'flex flex-col gap-[6px] min-w-0';
const LABEL = 'flex items-center justify-between gap-2 text-[12px] font-bold text-muted tracking-[.01em]';
const HINT = 'text-[11.5px] text-muted leading-[1.45]';
const INPUT = 'w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-[color:var(--dim,#B78E80)] placeholder:font-[450] focus:border-[var(--ap-violet)] focus:[box-shadow:0_0_0_3px_var(--ap-violet-soft)] focus:outline-none';
const MONO = '[font-family:var(--font-mono),Geist_Mono,ui-monospace,SFMono-Regular,Menlo,monospace]';
const PRESET = 'h-8 px-3 rounded-full border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_70%,transparent)] text-muted text-[12px] font-[650] cursor-pointer [transition:transform_.15s_ease,color_.15s_ease,border-color_.15s_ease,background_.15s_ease] hover:text-ink hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]';
const PRESET_ON = 'text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)] border-[color-mix(in_srgb,var(--ap-violet)_40%,transparent)]';

const BANNER = 'flex items-start gap-[10px] px-[14px] py-3 rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border border-transparent [animation:ap-fade-in_.25s_ease_both]';
const BANNER_BAD = 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]';
const BANNER_OK = 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] border-[color-mix(in_srgb,var(--ap-green)_22%,transparent)]';
const BANNER_INFO = 'bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]';
const BANNER_SVG = 'flex-none mt-px';

const STEP = 'flex gap-3 items-start';
const STEP_N = 'w-[30px] h-[30px] rounded-[10px] grid place-items-center flex-none text-[12px] font-[750] text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]';

const SECTION_HEAD = 'flex items-center justify-between gap-3 mt-[22px] mb-3 flex-wrap';
const SECTION_H2 = 'text-[17px] font-[720] tracking-[-.02em] flex items-center gap-2';

const TABLE_WRAP = 'overflow-x-auto rounded-2xl border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_76%,transparent)]';
const TABLE = 'w-full border-collapse text-[12px] min-w-[780px] [&_th]:text-left [&_th]:px-3 [&_th]:py-[10px] [&_th]:text-[10px] [&_th]:font-[750] [&_th]:uppercase [&_th]:tracking-[.06em] [&_th]:text-[color:var(--dim,#AF8170)] [&_th]:bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] [&_th]:whitespace-nowrap [&_th]:border-b [&_th]:border-line [&_td]:px-3 [&_td]:py-[11px] [&_td]:border-b [&_td]:border-[color-mix(in_srgb,var(--ap-border)_68%,transparent)] [&_td]:align-top [&_tr:last-child_td]:border-b-0 [&_tbody_tr:hover_td]:bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,transparent)]';
const CELL_R = 'text-right';
const CELL_STRONG = 'font-bold text-ink';
const CELL_MUTED = 'text-muted text-[11.5px]';
const ROW_ACTS = 'flex items-center gap-[5px] flex-wrap';

export default function GiftCodesTab({ data, act, notify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [created, setCreated] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const codes = data.giftCodes || [];
  const filtered = codes.filter((g) => {
    if (filter === 'active') return g.active;
    if (filter === 'inactive') return !g.active;
    return true;
  });

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setFormError('');
    setCreated(null);
  }

  async function create(e) {
    e.preventDefault();
    if (busy) return;
    setFormError('');
    setCreated(null);
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) { setFormError('Enter an amount greater than zero.'); return; }
    const maxUses = Number(form.max_uses || 1);
    if (!Number.isInteger(maxUses) || maxUses < 1) { setFormError('Max uses must be a whole number of at least 1.'); return; }
    setBusy(true);
    try {
      const res = await act({
        action: 'giftcode.create',
        code: form.code.trim().toUpperCase(),
        amount, max_uses: maxUses,
        expires_at: form.expires_at ? new Date(`${form.expires_at}T23:59:59+08:00`).toISOString() : null,
        note: form.note.trim(),
      });
      setCreated(res.giftCode);
      notify(`Gift code ${res.giftCode?.code || ''} created`);
      setForm(EMPTY_FORM);
    } catch (err) {
      setFormError(err.message || 'Could not create the gift code.');
    } finally {
      setBusy(false);
    }
  }

  async function toggle(g) {
    if (busyId) return;
    setBusyId(g.id);
    try {
      await act({ action: 'giftcode.toggle', id: g.id }, `Code ${g.code} ${g.active ? 'paused' : 'activated'}`);
    } catch (err) {
      notify(err.message || 'Could not update code.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function remove() {
    if (!removing || busy) return;
    setBusy(true);
    try {
      const code = removing.code;
      await act({ action: 'giftcode.delete', id: removing.id }, `Gift code ${code} deleted`);
      setRemoving(null);
    } catch (err) {
      notify(err.message || 'Could not delete code.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col">
      <div className={HEAD}>
        <div className="min-w-0">
          <span className={EYEBROW}><Icon name="gift" size={13} /> Manage</span>
          <h1 className="text-[clamp(25px,2.8vw,33px)] leading-[1.1] font-[760] tracking-[-.035em] mt-2 mb-[6px]">Gift codes</h1>
          <p className={SUB}>Create promo codes members can redeem for instant wallet credit. Control how many times each code can be used, set expiry dates and pause or delete codes anytime.</p>
        </div>
        <div className={HEAD_ACTS}>
          <span className={cn(CHIP, CHIP_TONE.slate)}>{codes.length} codes</span>
          <span className={cn(CHIP, CHIP_TONE.ok)}>{codes.filter((g) => g.active).length} active</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 items-start [@media(max-width:1180px)]:grid-cols-1" style={{ alignItems: 'start' }}>
        <form className={cn(CARD, CARD_LG, FORM_STACK)} onSubmit={create} noValidate>
          <div className={CARD_H} style={{ marginBottom: 2 }}><h3 className={CARD_H_H3}><Icon name="plus" size={17} /> Create a gift code</h3></div>
          <div className={FIELD_ROW}>
            <div className={FIELD}>
              <label className={LABEL} htmlFor="gc-code">Code <span className={HINT}>Optional — auto-generated</span></label>
              <input id="gc-code" className={cn(INPUT, MONO)} placeholder="e.g. WELCOME50" autoCapitalize="characters" value={form.code} onChange={(e) => setField('code', e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24))} />
              <span className={HINT}>3–24 letters, numbers, hyphen or underscore.</span>
            </div>
            <div className={FIELD}>
              <label className={LABEL} htmlFor="gc-amount">Reward amount (₱)</label>
              <input id="gc-amount" className={INPUT} inputMode="decimal" placeholder="50" value={form.amount} onChange={(e) => setField('amount', e.target.value.replace(/[^\d.]/g, ''))} />
              <div className="flex flex-wrap gap-[6px] mt-1" style={{ marginTop: 2 }}>
                {[20, 50, 100, 200].map((v) => <button key={v} type="button" className={cn(PRESET, Number(form.amount) === v && PRESET_ON)} onClick={() => setField('amount', String(v))}>{peso(v, { decimals: 0 })}</button>)}
              </div>
            </div>
          </div>
          <div className={FIELD_ROW}>
            <div className={FIELD}>
              <label className={LABEL} htmlFor="gc-uses">Maximum uses</label>
              <input id="gc-uses" className={INPUT} inputMode="numeric" placeholder="1" value={form.max_uses} onChange={(e) => setField('max_uses', e.target.value.replace(/[^\d]/g, '').slice(0, 7))} />
              <span className={HINT}>Each member can redeem a code once.</span>
            </div>
            <div className={FIELD}>
              <label className={LABEL} htmlFor="gc-exp">Expiry date <span className={HINT}>Optional</span></label>
              <input id="gc-exp" className={INPUT} type="date" value={form.expires_at} onChange={(e) => setField('expires_at', e.target.value)} />
              <span className={HINT}>Expires at 11:59 PM Philippine time.</span>
            </div>
          </div>
          <div className={FIELD}>
            <label className={LABEL} htmlFor="gc-note">Internal note <span className={HINT}>Optional · shown to members</span></label>
            <input id="gc-note" className={INPUT} placeholder="e.g. Welcome promo for new members" maxLength={120} value={form.note} onChange={(e) => setField('note', e.target.value)} />
          </div>
          {formError ? <div className={cn(BANNER, BANNER_BAD)}><Icon name="warning" size={17} className={BANNER_SVG} /><span>{formError}</span></div> : null}
          {created ? (
            <div className={cn(BANNER, BANNER_OK, 'items-center')} style={{ alignItems: 'center' }}>
              <Icon name="check" size={17} className={BANNER_SVG} />
              <span className="flex-1"><b>{created.code}</b> created for {peso(created.amount)} · {created.max_uses} use{created.max_uses === 1 ? '' : 's'}.</span>
              <CopyButton text={created.code} label="Copy code" className={cn(BTN_BASE, BTN_SOFT, BTN_SM)} />
            </div>
          ) : null}
          <button type="submit" className={cn(BTN_BASE, BTN_PRIMARY)} disabled={busy}>
            {busy ? <Spinner label="Creating…" small /> : <><Icon name="gift" size={16} /> Create gift code</>}
          </button>
        </form>

        <div className={cn(CARD, CARD_LG, CARD_TINT)}>
          <div className={CARD_H}><h3 className={CARD_H_H3}><Icon name="info" size={17} /> How gift codes behave</h3></div>
          <div className="flex flex-col gap-3">
            <div className={STEP}><span className={STEP_N}>1</span><div><b className="block text-[13.5px] font-[680] mb-[2px]">Instant wallet credit</b><p className="text-[12px] leading-[1.5] text-muted">Redeeming a code adds the full amount to the member’s wallet and records a ledger entry with the code as reference.</p></div></div>
            <div className={STEP}><span className={STEP_N}>2</span><div><b className="block text-[13.5px] font-[680] mb-[2px]">One redemption per member</b><p className="text-[12px] leading-[1.5] text-muted">A member can’t redeem the same code twice, even if uses remain for other members.</p></div></div>
            <div className={STEP}><span className={STEP_N}>3</span><div><b className="block text-[13.5px] font-[680] mb-[2px]">Pause instead of deleting</b><p className="text-[12px] leading-[1.5] text-muted">Toggling a code off stops new redemptions while keeping its redemption history for your records.</p></div></div>
          </div>
          <div className={cn(BANNER, BANNER_INFO)} style={{ marginTop: 12 }}><Icon name="shield" size={16} className={BANNER_SVG} /><span>Every creation, toggle and deletion is recorded in the audit log with your staff account.</span></div>
        </div>
      </div>

      <div className={SECTION_HEAD}>
        <h2 className={SECTION_H2}><Icon name="gift" size={18} /> All gift codes</h2>
        <Segmented
          ariaLabel="Filter gift codes" value={filter} onChange={setFilter}
          options={[
            { id: 'all', label: 'All', count: codes.length },
            { id: 'active', label: 'Active', count: codes.filter((g) => g.active).length },
            { id: 'inactive', label: 'Inactive', count: codes.filter((g) => !g.active).length },
          ]}
        />
      </div>

      <div className={TABLE_WRAP}>
        <table className={TABLE}>
          <thead>
            <tr><th>Code</th><th className={CELL_R}>Amount</th><th>Uses</th><th>Expires</th><th>Note</th><th>Status</th><th>Created</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map((g) => {
              const expired = g.expires_at && new Date(g.expires_at).getTime() < Date.now();
              const full = g.redeemed_count >= g.max_uses;
              return (
                <tr key={g.id}>
                  <td>
                    <div className="flex items-center gap-[6px]" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className={cn(MONO, CELL_STRONG)} style={{ fontSize: 13, letterSpacing: '.04em' }}>{g.code}</span>
                      <CopyButton text={g.code} label="" copiedLabel="" className={cn(BTN_BASE, BTN_GHOST, BTN_SM, BTN_ICON_SM)} />
                    </div>
                  </td>
                  <td className={cn(CELL_R, CELL_STRONG)}>{peso(g.amount)}</td>
                  <td>{g.redeemed_count} / {g.max_uses}<div className="h-2 rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)] overflow-hidden" style={{ marginTop: 4, height: 5, width: 70 }}><i className="block h-full rounded-[inherit] bg-[linear-gradient(90deg,#D2663E,#D49B7E)] [transition:width_.5s_ease]" style={{ width: `${Math.min(100, Math.round((g.redeemed_count / Math.max(1, g.max_uses)) * 100))}%` }} /></div></td>
                  <td className={CELL_MUTED}>{g.expires_at ? <>{fmtDate(g.expires_at)}{expired ? <div style={{ color: 'var(--ap-red)' }}>Expired</div> : null}</> : 'Never'}</td>
                  <td className={CELL_MUTED} style={{ maxWidth: 180 }}>{g.note || '—'}</td>
                  <td>
                    {!g.active ? <span className={cn(CHIP, CHIP_TABLE, CHIP_TONE.slate, CHIP_DOT)}>Paused</span> : expired ? <span className={cn(CHIP, CHIP_TABLE, CHIP_TONE.bad, CHIP_DOT)}>Expired</span> : full ? <span className={cn(CHIP, CHIP_TABLE, CHIP_TONE.warn, CHIP_DOT)}>Used up</span> : <span className={cn(CHIP, CHIP_TABLE, CHIP_TONE.ok, CHIP_DOT)}>Active</span>}
                  </td>
                  <td className={CELL_MUTED}>{fmtDateTime(g.created_at)}</td>
                  <td>
                    <div className={ROW_ACTS}>
                      <button type="button" className={cn(BTN_BASE, g.active ? BTN_GHOST : BTN_SOFT, BTN_ROW_SM)} onClick={() => toggle(g)} disabled={busyId === g.id}>
                        {busyId === g.id ? <Spinner label="" small /> : <Icon name={g.active ? 'close' : 'check'} size={13} />} {g.active ? 'Pause' : 'Activate'}
                      </button>
                      <button type="button" className={cn(BTN_BASE, BTN_DANGER, BTN_ROW_SM)} onClick={() => setRemoving(g)}><Icon name="trash" size={13} /> Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!filtered.length ? (
          <EmptyState icon="gift" title="No gift codes here" text={filter === 'all' ? 'Create your first gift code using the form above.' : 'No codes match this filter.'}>
            <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM, 'mt-2')} onClick={() => setFilter('all')}>View all codes</button>
          </EmptyState>
        ) : null}
      </div>

      <Modal open={!!removing} onClose={() => { if (!busy) setRemoving(null); }} title="Delete gift code" sub={removing ? `${removing.code} · ${peso(removing.amount)}` : ''}>
        {removing ? (
          <div className={FORM_STACK}>
            <div className={cn(BANNER, BANNER_BAD)}><Icon name="warning" size={17} className={BANNER_SVG} /><span>Deleting <b>{removing.code}</b> removes the code permanently. {removing.redeemed_count > 0 ? `Its ${removing.redeemed_count} existing redemption${removing.redeemed_count === 1 ? '' : 's'} will also be removed from history.` : 'It has not been redeemed yet.'}</span></div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className={cn(BTN_BASE, BTN_GHOST)} onClick={() => setRemoving(null)} disabled={busy}>Keep code</button>
              <button type="button" className={cn(BTN_BASE, BTN_DANGER_SOLID)} onClick={remove} disabled={busy}>{busy ? <Spinner label="Deleting…" small /> : <><Icon name="trash" size={15} /> Delete permanently</>}</button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
