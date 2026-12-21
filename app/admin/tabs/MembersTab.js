'use client';

import { useMemo, useState } from 'react';
import Icon from '../../../components/icons.js';
import { Modal, Spinner, Segmented, EmptyState, CopyButton } from '../../../components/ui.js';
import { peso, fmtDate, nicePhone } from '../../../lib/format.js';
import { cn } from '../../../lib/utils.js';

const ROLE_TONE = { admin: 'violet', csr: 'sky', member: 'slate' };

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_PRIMARY = 'border-transparent text-[#1A110B] dark:text-[#150D09] bg-[image:var(--ap-grad)] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:-translate-y-px hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';
const BTN_GHOST = 'border-line bg-transparent text-ink hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';
const BTN_ROW_SM = 'h-[30px] px-[10px] text-[11.5px] gap-[5px]';

const CARD_H = 'text-[15.5px] font-[720] tracking-[-.02em] flex items-center gap-[7px] [&_svg]:text-[var(--ap-violet)]';
const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const HEAD = 'flex items-end justify-between gap-[14px] flex-wrap mb-[18px] [@media(max-width:720px)]:items-start';
const HEAD_ACTS = 'flex items-center gap-[6px] flex-wrap [@media(max-width:720px)]:w-full';
const TOOLS = 'flex items-center justify-between gap-[10px] flex-wrap mb-[14px]';

const CHIP = 'inline-flex items-center gap-[5px] h-6 px-[9px] rounded-full text-[11px] font-bold tracking-[.01em] whitespace-nowrap bg-[var(--ap-slate-soft)] text-muted border border-transparent';
const CHIP_TONE = {
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  mint: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  warn: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  gold: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  bad: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  rose: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  sky: 'bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]',
  violet: 'bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#EBD1C4]',
  pink: 'bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]',
  slate: '',
};
const CHIP_DOT = "before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current";

const SEARCH = 'relative flex items-center gap-2 h-[42px] px-3 rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_82%,transparent)] flex-[0_1_330px] max-w-[330px] min-w-[180px] focus-within:border-[color-mix(in_srgb,var(--ap-violet)_55%,transparent)] focus-within:[box-shadow:0_0_0_4px_var(--ap-violet-soft)] [@media(max-width:720px)]:flex-[1_1_100%] [@media(max-width:720px)]:max-w-none';
const SEARCH_INPUT = 'flex-1 min-w-0 border-0 outline-none bg-transparent text-ink text-[13px] h-full placeholder:text-[color:var(--dim,#B78E80)] focus:outline-none';
const SEARCH_BTN = 'border-0 bg-transparent text-muted cursor-pointer grid place-items-center p-[3px] rounded-[7px] hover:text-ink hover:bg-[color-mix(in_srgb,var(--ap-ink)_7%,transparent)]';

const TABLE_WRAP = 'overflow-x-auto rounded-2xl border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_76%,transparent)]';
const TABLE = 'w-full border-collapse text-[12px] min-w-[780px] [&_th]:text-left [&_th]:px-3 [&_th]:py-[10px] [&_th]:text-[10px] [&_th]:font-[750] [&_th]:uppercase [&_th]:tracking-[.06em] [&_th]:text-[color:var(--dim,#AF8170)] [&_th]:bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] [&_th]:whitespace-nowrap [&_th]:border-b [&_th]:border-line [&_td]:px-3 [&_td]:py-[11px] [&_td]:border-b [&_td]:border-[color-mix(in_srgb,var(--ap-border)_68%,transparent)] [&_td]:align-top [&_tr:last-child_td]:border-b-0 [&_tbody_tr:hover_td]:bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,transparent)]';
const CELL_R = 'text-right';
const CELL_STRONG = 'font-bold text-ink';
const CELL_MUTED = 'text-muted text-[11.5px]';
const MONO = "[font-family:var(--font-mono),Geist_Mono,ui-monospace,monospace]";

const INPUT = 'w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-[color:var(--dim,#B78E80)] placeholder:font-[450] focus:border-[var(--ap-violet)] focus:[box-shadow:0_0_0_3px_var(--ap-violet-soft)] focus:outline-none';
const SELECT = cn(INPUT, 'appearance-none pr-9 [background-image:linear-gradient(45deg,transparent_50%,var(--ap-muted)_50%),linear-gradient(135deg,var(--ap-muted)_50%,transparent_50%)] [background-position:calc(100%-18px)_20px,calc(100%-13px)_20px] [background-size:5px_5px,5px_5px] [background-repeat:no-repeat]');
const LABEL = 'flex items-center justify-between gap-2 text-[12px] font-bold text-muted tracking-[.01em]';
const FIELD = 'flex flex-col gap-[6px] min-w-0';
const FIELD_ROW = 'grid grid-cols-2 gap-3 [@media(max-width:560px)]:grid-cols-1';
const HINT = 'text-[11.5px] text-muted leading-[1.45]';
const FORM_STACK = 'flex flex-col gap-[14px]';
const BANNER = 'flex items-start gap-[10px] px-[14px] py-3 rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border border-transparent [animation:ap-fade-in_.25s_ease_both]';
const BANNER_BAD = 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]';
const BANNER_WARN = 'bg-[var(--ap-gold-soft)] text-[color:color-mix(in_srgb,var(--ap-gold)_78%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-gold)_25%,transparent)]';
const BANNER_OK = 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] border-[color-mix(in_srgb,var(--ap-green)_22%,transparent)]';
const BANNER_SVG = 'flex-none mt-px';

const CHECK = 'flex items-start gap-[9px] px-3 py-[10px] rounded-[14px] border border-line bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,var(--surface,#fff))] cursor-pointer';
const CHECK_INPUT = 'w-[17px] h-[17px] m-[1px_0_0] accent-[var(--ap-violet)] flex-none';
const PRESET_BTN = 'h-8 px-3 rounded-full border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_70%,transparent)] text-muted text-[12px] font-[650] cursor-pointer [transition:transform_.15s_ease,color_.15s_ease,border-color_.15s_ease,background_.15s_ease] hover:text-ink hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] hover:-translate-y-px';
const PRESET_ON = 'text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)] border-[color-mix(in_srgb,var(--ap-violet)_40%,transparent)]';

export default function MembersTab({ data, act, notify }) {
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [adjusting, setAdjusting] = useState(null);
  const [resetting, setResetting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [tempPassword, setTempPassword] = useState('Temp@12345');
  const [resetResult, setResetResult] = useState(null);

  const members = data.members || [];
  const me = data.me;

  const counts = useMemo(() => ({
    all: members.length,
    admin: members.filter((m) => m.role === 'admin').length,
    csr: members.filter((m) => m.role === 'csr').length,
    member: members.filter((m) => m.role === 'member').length,
  }), [members]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return members.filter((m) => {
      if (roleFilter !== 'all' && m.role !== roleFilter) return false;
      if (!needle) return true;
      return `${m.username} ${m.full_name || ''} ${m.email || ''} ${m.referral_code} ${m.referred_by_username || ''}`.toLowerCase().includes(needle);
    });
  }, [members, q, roleFilter]);

  function openEdit(m) {
    setEditing({
      ...m, role: m.role, full_name: m.full_name || '', email: m.email || '',
      email_verified: !!m.email_verified, withdraw_locked: !!m.withdraw_locked,
      lock_reason: m.lock_reason || '', must_change_password: !!m.must_change_password,
    });
    setFormError('');
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (busy || !editing) return;
    setFormError('');
    setBusy(true);
    try {
      await act({
        action: 'member.update', userId: editing.id, full_name: editing.full_name, email: editing.email,
        role: editing.role, email_verified: editing.email_verified, withdraw_locked: editing.withdraw_locked,
        lock_reason: editing.lock_reason, must_change_password: editing.must_change_password,
      }, `${editing.full_name || editing.username} updated`);
      setEditing(null);
    } catch (err) {
      setFormError(err.message || 'Could not update member.');
    } finally {
      setBusy(false);
    }
  }

  function openAdjust(m) {
    setAdjusting({ member: m, amount: '', note: '', mode: 'add' });
    setFormError('');
  }

  async function saveAdjust(e) {
    e.preventDefault();
    if (busy || !adjusting) return;
    setFormError('');
    const raw = Number(adjusting.amount);
    if (!Number.isFinite(raw) || raw === 0) { setFormError('Enter a non-zero amount.'); return; }
    if (!adjusting.note.trim()) { setFormError('Add a short note for the adjustment.'); return; }
    const signed = adjusting.mode === 'deduct' ? -Math.abs(raw) : Math.abs(raw);
    setBusy(true);
    try {
      await act({ action: 'member.adjust', userId: adjusting.member.id, amount: signed, note: adjusting.note.trim() }, `Wallet adjusted for ${adjusting.member.full_name || adjusting.member.username}`);
      setAdjusting(null);
    } catch (err) {
      setFormError(err.message || 'Could not adjust wallet.');
    } finally {
      setBusy(false);
    }
  }

  function openReset(m) {
    setResetting(m);
    setTempPassword('Temp@12345');
    setResetResult(null);
    setFormError('');
  }

  async function doReset(e) {
    e.preventDefault();
    if (busy || !resetting) return;
    setFormError('');
    setBusy(true);
    try {
      const res = await act({ action: 'member.reset_password', userId: resetting.id, temp_password: tempPassword }, 'Temporary password set');
      setResetResult(res.temp_password || tempPassword);
    } catch (err) {
      setFormError(err.message || 'Could not reset password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col">
      <div className={HEAD}>
        <div className="min-w-0">
          <span className={EYEBROW}><Icon name="users" size={13} /> Manage</span>
          <h1 className="text-[clamp(25px,2.8vw,33px)] leading-[1.1] font-[760] tracking-[-.035em] mt-2 mb-[6px]">Members</h1>
          <p className={SUB}>Search accounts, adjust wallets, update roles and lock or unlock withdrawals.</p>
        </div>
        <div className={HEAD_ACTS}>
          <span className={cn(CHIP, CHIP_TONE.slate)}>{members.length} accounts</span>
          <span className={cn(CHIP, CHIP_TONE.violet)}>{peso(data.overview.total_balance)} total balance</span>
        </div>
      </div>

      <div className={TOOLS}>
        <Segmented
          ariaLabel="Filter by role" value={roleFilter} onChange={setRoleFilter}
          options={[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'member', label: 'Members', count: counts.member },
            { id: 'csr', label: 'Support', count: counts.csr },
            { id: 'admin', label: 'Admins', count: counts.admin },
          ]}
        />
        <div className={SEARCH}>
          <Icon name="search" size={17} className="text-muted flex-none" />
          <input type="search" className={SEARCH_INPUT} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, number, email, code…" aria-label="Search members" />
          {q ? <button type="button" className={SEARCH_BTN} aria-label="Clear search" onClick={() => setQ('')}><Icon name="close" size={15} /></button> : null}
        </div>
      </div>

      <div className={TABLE_WRAP}>
        <table className={TABLE}>
          <thead>
            <tr>
              <th>Member</th><th>Role</th><th className={CELL_R}>Balance</th><th>Fleet</th><th className={CELL_R}>Earned</th><th>Team</th><th>Status</th><th>Joined</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id}>
                <td>
                  <div className={CELL_STRONG}>{m.full_name || '—'} {m.id === me.id ? <span className={cn(CHIP, CHIP_TONE.violet)} style={{ height: 19, fontSize: 9.5, marginLeft: 4 }}>You</span> : null}</div>
                  <div className={CELL_MUTED}>{nicePhone(m.username)}{m.email ? ` · ${m.email}` : ''}</div>
                </td>
                <td><span className={cn(CHIP, CHIP_TONE[ROLE_TONE[m.role] || 'slate'])}>{m.role === 'csr' ? 'support' : m.role}</span></td>
                <td className={cn(CELL_R, CELL_STRONG)}>{peso(m.balance)}</td>
                <td><div className={CELL_STRONG}>{m.active_positions} active</div><div className={CELL_MUTED}>{peso(m.total_invested, { decimals: 0 })} invested</div></td>
                <td className={CELL_R}>{peso(m.total_earned)}</td>
                <td>{m.referrals} invited{m.referred_by_username ? <div className={CELL_MUTED}>via {m.referred_by_username}</div> : null}</td>
                <td>
                  {m.withdraw_locked
                    ? <span className={cn(CHIP, CHIP_TONE.bad, CHIP_DOT)}>On hold</span>
                    : m.must_change_password ? <span className={cn(CHIP, CHIP_TONE.warn, CHIP_DOT)}>Temp password</span> : <span className={cn(CHIP, CHIP_TONE.ok, CHIP_DOT)}>Active</span>}
                </td>
                <td className={CELL_MUTED}>{fmtDate(m.created_at)}</td>
                <td>
                  <div className="flex items-center gap-[5px] flex-wrap">
                    <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_ROW_SM)} onClick={() => openEdit(m)}><Icon name="edit" size={13} /> Edit</button>
                    <button type="button" className={cn(BTN_BASE, BTN_GHOST, BTN_ROW_SM)} onClick={() => openAdjust(m)}><Icon name="cash" size={13} /> Adjust</button>
                    <button type="button" className={cn(BTN_BASE, BTN_GHOST, BTN_ROW_SM)} onClick={() => openReset(m)}><Icon name="key" size={13} /> Reset</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length ? (
          <EmptyState icon="users" title="No members found" text={q ? 'Try a different search term or clear the filters.' : 'No accounts match this filter.'}>
            <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM, 'mt-2')} onClick={() => { setQ(''); setRoleFilter('all'); }}>Clear filters</button>
          </EmptyState>
        ) : null}
      </div>
      <p className="text-[11px] leading-[1.5] text-muted" style={{ marginTop: 10 }}>Showing {filtered.length} of {members.length} accounts. Member data updates live after each action.</p>

      {/* Edit member */}
      <Modal open={!!editing} onClose={() => { if (!busy) setEditing(null); }} title="Edit member" sub={editing ? `${nicePhone(editing.username)} · joined ${fmtDate(editing.created_at)}` : ''} size="lg">
        {editing ? (
          <form onSubmit={saveEdit} className={FORM_STACK} noValidate>
            <div className={FIELD_ROW}>
              <div className={FIELD}>
                <label className={LABEL} htmlFor="me-name">Full name</label>
                <input id="me-name" className={INPUT} value={editing.full_name} onChange={(e) => setEditing({ ...editing, full_name: e.target.value })} maxLength={80} />
              </div>
              <div className={FIELD}>
                <label className={LABEL} htmlFor="me-email">Email</label>
                <input id="me-email" className={INPUT} type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} placeholder="No email" />
              </div>
            </div>
            <div className={FIELD_ROW}>
              <div className={FIELD}>
                <label className={LABEL} htmlFor="me-role">Role</label>
                <select id="me-role" className={SELECT} value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })}>
                  <option value="member">Member</option>
                  <option value="csr">Support agent (CSR)</option>
                  <option value="admin">Administrator</option>
                </select>
                <span className={HINT}>Admin and CSR accounts can access this panel.</span>
              </div>
              <div className={FIELD}>
                <label className={LABEL}>Balance</label>
                <input className={cn(INPUT, MONO)} value={peso(editing.balance)} readOnly disabled aria-label="Balance" />
                <span className={HINT}>Use “Adjust wallet” to change balance.</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label className={CHECK}><input type="checkbox" className={CHECK_INPUT} checked={editing.email_verified} onChange={(e) => setEditing({ ...editing, email_verified: e.target.checked })} /><span className="min-w-0"><b className="block text-[12.5px] font-[680]">Email verified</b><small className="block text-[11px] text-muted leading-[1.45] mt-px">Mark the recovery email as confirmed</small></span></label>
              <label className={CHECK}><input type="checkbox" className={CHECK_INPUT} checked={editing.must_change_password} onChange={(e) => setEditing({ ...editing, must_change_password: e.target.checked })} /><span className="min-w-0"><b className="block text-[12.5px] font-[680]">Force password change</b><small className="block text-[11px] text-muted leading-[1.45] mt-px">Member must choose a new password at next sign-in</small></span></label>
              <label className={CHECK}><input type="checkbox" className={CHECK_INPUT} checked={editing.withdraw_locked} onChange={(e) => setEditing({ ...editing, withdraw_locked: e.target.checked })} /><span className="min-w-0"><b className="block text-[12.5px] font-[680]">Withdrawals on hold</b><small className="block text-[11px] text-muted leading-[1.45] mt-px">Blocks new withdrawal requests from this account</small></span></label>
            </div>
            {editing.withdraw_locked ? (
              <div className={FIELD}>
                <label className={LABEL} htmlFor="me-lock">Hold reason <span className={HINT}>Shown to the member</span></label>
                <input id="me-lock" className={INPUT} value={editing.lock_reason} onChange={(e) => setEditing({ ...editing, lock_reason: e.target.value })} maxLength={160} placeholder="e.g. Account under review — contact support" />
              </div>
            ) : null}
            {formError ? <div className={cn(BANNER, BANNER_BAD)}><Icon name="warning" size={17} className={BANNER_SVG} /><span>{formError}</span></div> : null}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className={cn(BTN_BASE, BTN_GHOST)} onClick={() => setEditing(null)} disabled={busy}>Cancel</button>
              <button type="submit" className={cn(BTN_BASE, BTN_PRIMARY)} disabled={busy}>{busy ? <Spinner label="Saving…" small /> : <><Icon name="check" size={16} /> Save changes</>}</button>
            </div>
          </form>
        ) : null}
      </Modal>

      {/* Adjust wallet */}
      <Modal open={!!adjusting} onClose={() => { if (!busy) setAdjusting(null); }} title="Adjust wallet" sub={adjusting ? `${adjusting.member.full_name || adjusting.member.username} · balance ${peso(adjusting.member.balance)}` : ''}>
        {adjusting ? (
          <form onSubmit={saveAdjust} className={FORM_STACK} noValidate>
            <div className={FIELD}>
              <label className={LABEL}>Type</label>
              <Segmented
                ariaLabel="Adjustment type" value={adjusting.mode}
                onChange={(v) => { setAdjusting({ ...adjusting, mode: v }); setFormError(''); }}
                options={[{ id: 'add', label: 'Credit (+)' }, { id: 'deduct', label: 'Debit (−)' }]}
              />
            </div>
            <div className={FIELD}>
              <label className={LABEL} htmlFor="adj-amt">Amount</label>
              <div className="flex items-center gap-[6px] h-[52px] px-[14px] rounded-[15px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)]">
                <span className="text-[18px] font-bold text-muted">₱</span>
                <input id="adj-amt" className="flex-1 min-w-0 border-0 outline-none bg-transparent text-ink text-[22px] font-[750] tracking-[-.02em] tabular-nums" inputMode="decimal" placeholder="0.00" value={adjusting.amount} onChange={(e) => { setAdjusting({ ...adjusting, amount: e.target.value.replace(/[^\d.]/g, '') }); setFormError(''); }} />
              </div>
              <div className="flex flex-wrap gap-[6px] mt-1">
                {[50, 100, 500, 1000].map((v) => (
                  <button key={v} type="button" className={cn(PRESET_BTN, Number(adjusting.amount) === v && PRESET_ON)} onClick={() => setAdjusting({ ...adjusting, amount: String(v) })}>{peso(v, { decimals: 0 })}</button>
                ))}
              </div>
            </div>
            <div className={FIELD}>
              <label className={LABEL} htmlFor="adj-note">Note <span className={HINT}>Required · visible to member</span></label>
              <input id="adj-note" className={INPUT} value={adjusting.note} onChange={(e) => { setAdjusting({ ...adjusting, note: e.target.value }); setFormError(''); }} maxLength={200} placeholder="e.g. Manual GCash top-up verification" />
            </div>
            {adjusting.mode === 'deduct' ? <div className={cn(BANNER, BANNER_WARN)}><Icon name="warning" size={16} className={BANNER_SVG} /><span>Debits cannot make the wallet balance negative.</span></div> : null}
            {formError ? <div className={cn(BANNER, BANNER_BAD)}><Icon name="warning" size={17} className={BANNER_SVG} /><span>{formError}</span></div> : null}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className={cn(BTN_BASE, BTN_GHOST)} onClick={() => setAdjusting(null)} disabled={busy}>Cancel</button>
              <button type="submit" className={cn(BTN_BASE, BTN_PRIMARY)} disabled={busy}>{busy ? <Spinner label="Applying…" small /> : <><Icon name="cash" size={16} /> {adjusting.mode === 'deduct' ? 'Debit wallet' : 'Credit wallet'}</>}</button>
            </div>
          </form>
        ) : null}
      </Modal>

      {/* Reset password */}
      <Modal open={!!resetting} onClose={() => { if (!busy) setResetting(null); }} title="Reset member password" sub={resetting ? `${resetting.full_name || resetting.username} · ${nicePhone(resetting.username)}` : ''}>
        {resetting ? (
          resetResult ? (
            <div className={FORM_STACK}>
              <div className={cn(BANNER, BANNER_OK)}><Icon name="check" size={17} className={BANNER_SVG} /><span><b>Password reset.</b> Share this temporary password with the member. They’ll be asked to choose a new password when they sign in.</span></div>
              <div className="flex items-center gap-2">
                <input className={cn(INPUT, 'h-10 text-[12px]', MONO)} readOnly value={resetResult} aria-label="Temporary password" onFocus={(e) => e.target.select()} />
                <CopyButton text={resetResult} label="Copy" className={cn(BTN_BASE, BTN_PRIMARY)} />
              </div>
              <button type="button" className={cn(BTN_BASE, BTN_GHOST, 'w-full')} onClick={() => setResetting(null)}>Done</button>
            </div>
          ) : (
            <form onSubmit={doReset} className={FORM_STACK} noValidate>
              <div className={cn(BANNER, BANNER_WARN)}><Icon name="warning" size={16} className={BANNER_SVG} /><span>The member’s current password stops working immediately. They’ll be required to set a new one at next sign-in.</span></div>
              <div className={FIELD}>
                <label className={LABEL} htmlFor="rs-pw">Temporary password</label>
                <div className="flex items-center gap-2">
                  <input id="rs-pw" className={cn(INPUT, 'h-10 text-[12px]', MONO)} value={tempPassword} onChange={(e) => { setTempPassword(e.target.value); setFormError(''); }} maxLength={72} />
                  <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM)} onClick={() => setTempPassword('Temp@12345')}>Default</button>
                </div>
                <span className={HINT}>At least 6 characters. Avoid common passwords like “123456”.</span>
              </div>
              {formError ? <div className={cn(BANNER, BANNER_BAD)}><Icon name="warning" size={17} className={BANNER_SVG} /><span>{formError}</span></div> : null}
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button type="button" className={cn(BTN_BASE, BTN_GHOST)} onClick={() => setResetting(null)} disabled={busy}>Cancel</button>
                <button type="submit" className={cn(BTN_BASE, BTN_PRIMARY)} disabled={busy}>{busy ? <Spinner label="Resetting…" small /> : <><Icon name="key" size={16} /> Reset password</>}</button>
              </div>
            </form>
          )
        ) : null}
      </Modal>
    </div>
  );
}
