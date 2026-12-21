'use client';

import { useMemo, useState } from 'react';
import Icon from '../../../components/icons.js';
import { EmptyState } from '../../../components/ui.js';
import { fmtDateTime, timeAgo } from '../../../lib/format.js';
import { cn } from '../../../lib/utils.js';

function toneFor(action) {
  if (action.startsWith('withdrawal')) return 'gold';
  if (action.startsWith('deposit')) return 'sky';
  if (action.startsWith('giftcode')) return 'pink';
  if (action.startsWith('settings')) return 'violet';
  if (action.startsWith('member')) return 'mint';
  if (action.startsWith('support')) return 'sky';
  return 'slate';
}

function metaText(meta) {
  if (!meta) return '';
  if (typeof meta === 'string') return meta;
  try {
    const s = JSON.stringify(meta);
    return s === '{}' ? '' : s;
  } catch { return ''; }
}

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';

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
const CHIP_TABLE = 'h-[22px] text-[10.5px]';

const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const HEAD = 'flex items-end justify-between gap-[14px] flex-wrap mb-[18px] [@media(max-width:720px)]:items-start';
const HEAD_ACTS = 'flex items-center gap-[6px] flex-wrap [@media(max-width:720px)]:w-full';
const TOOLS = 'flex items-center justify-between gap-[10px] flex-wrap mb-[14px]';

const SEARCH = 'relative flex items-center gap-2 h-[42px] px-3 rounded-[13px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_82%,transparent)] flex-[0_1_330px] max-w-[330px] min-w-[180px] focus-within:border-[color-mix(in_srgb,var(--ap-violet)_55%,transparent)] focus-within:[box-shadow:0_0_0_4px_var(--ap-violet-soft)] [@media(max-width:720px)]:flex-[1_1_100%] [@media(max-width:720px)]:max-w-none';
const SEARCH_INPUT = 'flex-1 min-w-0 border-0 outline-none bg-transparent text-ink text-[13px] h-full placeholder:text-[color:var(--dim,#B78E80)] focus:outline-none';
const SEARCH_BTN = 'border-0 bg-transparent text-muted cursor-pointer grid place-items-center p-[3px] rounded-[7px] hover:text-ink hover:bg-[color-mix(in_srgb,var(--ap-ink)_7%,transparent)]';
const SHOW_NOTE = 'text-[12px] text-muted inline-flex items-center gap-[6px]';

const TABLE_WRAP = 'overflow-x-auto rounded-2xl border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_76%,transparent)]';
const TABLE = 'w-full border-collapse text-[12px] min-w-[780px] [&_th]:text-left [&_th]:px-3 [&_th]:py-[10px] [&_th]:text-[10px] [&_th]:font-[750] [&_th]:uppercase [&_th]:tracking-[.06em] [&_th]:text-[color:var(--dim,#AF8170)] [&_th]:bg-[color-mix(in_srgb,var(--ap-ink)_3.5%,transparent)] [&_th]:whitespace-nowrap [&_th]:border-b [&_th]:border-line [&_td]:px-3 [&_td]:py-[11px] [&_td]:border-b [&_td]:border-[color-mix(in_srgb,var(--ap-border)_68%,transparent)] [&_td]:align-top [&_tr:last-child_td]:border-b-0 [&_tbody_tr:hover_td]:bg-[color-mix(in_srgb,var(--ap-ink)_2.5%,transparent)]';
const CELL_STRONG = 'font-bold text-ink';
const CELL_MUTED = 'text-muted text-[11.5px]';
const CELL_MONO = '[font-family:var(--font-mono),Geist_Mono,ui-monospace,monospace] text-[11.5px]';

export default function AuditTab({ data }) {
  const [q, setQ] = useState('');
  const rows = data.audit || [];
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((a) => `${a.actor_name || ''} ${a.action} ${a.target || ''} ${metaText(a.meta)}`.toLowerCase().includes(needle));
  }, [rows, q]);

  return (
    <div className="flex flex-col">
      <div className={HEAD}>
        <div className="min-w-0">
          <span className={EYEBROW}><Icon name="list" size={13} /> Accountability</span>
          <h1 className="text-[clamp(25px,2.8vw,33px)] leading-[1.1] font-[760] tracking-[-.035em] mt-2 mb-[6px]">Audit log</h1>
          <p className={SUB}>A chronological record of staff and member security actions — wallet adjustments, payout decisions, gift codes, settings changes and more. The latest 200 events are shown.</p>
        </div>
        <div className={HEAD_ACTS}>
          <span className={cn(CHIP, CHIP_TONE.slate)}>{rows.length} events</span>
        </div>
      </div>

      <div className={TOOLS}>
        <div className={SEARCH} style={{ maxWidth: 420 }}>
          <Icon name="search" size={17} className="text-muted flex-none" />
          <input type="search" className={SEARCH_INPUT} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search actor, action, target or details…" aria-label="Search audit log" />
          {q ? <button type="button" className={SEARCH_BTN} aria-label="Clear search" onClick={() => setQ('')}><Icon name="close" size={15} /></button> : null}
        </div>
        <span className={SHOW_NOTE}><Icon name="shield" size={14} /> Read-only log</span>
      </div>

      <div className={TABLE_WRAP}>
        <table className={TABLE}>
          <thead>
            <tr><th>When</th><th>Actor</th><th>Action</th><th>Target</th><th>Details</th></tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id}>
                <td className={CELL_MUTED} style={{ whiteSpace: 'nowrap' }}>{fmtDateTime(a.created_at)}<div>{timeAgo(a.created_at)}</div></td>
                <td className={CELL_STRONG}>{a.actor_name || 'system'}{a.actor_id ? <div className={CELL_MUTED}>ID #{a.actor_id}</div> : null}</td>
                <td><span className={cn(CHIP, CHIP_TABLE, CHIP_TONE[toneFor(a.action)] || CHIP_TONE.slate)} style={{ fontFamily: 'var(--font-mono), monospace', fontSize: 10.5 }}>{a.action}</span></td>
                <td className={CELL_MONO}>{a.target || '—'}</td>
                <td className={CELL_MUTED} style={{ maxWidth: 320, wordBreak: 'break-word' }}>{metaText(a.meta) || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length ? (
          <EmptyState icon="list" title={rows.length ? 'No matching events' : 'No audit events yet'} text={rows.length ? 'Try a different keyword to find an event.' : 'Staff actions will be recorded here as they happen.'}>
            {rows.length ? <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM, 'mt-2')} onClick={() => setQ('')}>Clear search</button> : null}
          </EmptyState>
        ) : null}
      </div>
      <p className="text-[11px] leading-[1.5] text-muted" style={{ marginTop: 10 }}>Showing {filtered.length} of {rows.length} recent events. Audit entries are written automatically by the server for sensitive actions.</p>
    </div>
  );
}
