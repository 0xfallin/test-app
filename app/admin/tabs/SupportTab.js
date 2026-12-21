'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../../components/icons.js';
import { Spinner, EmptyState } from '../../../components/ui.js';
import { fmtDateTime, timeAgo, nicePhone } from '../../../lib/format.js';
import { cn } from '../../../lib/utils.js';

const QUICK_REPLIES = [
  'Thanks for reaching out! We’re checking this for you now.',
  'Your withdrawal has been processed. Please check your wallet or bank account.',
  'Please update your payout wallet details and try again.',
  'Could you share a screenshot or the reference number so we can look into it?',
];

const BTN_BASE = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed';
const BTN_PRIMARY = 'border-transparent text-[#1A110B] dark:text-[#150D09] bg-[image:var(--ap-grad)] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:-translate-y-px hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]';
const BTN_SOFT = 'border-transparent text-[color:var(--ap-violet)] dark:text-[#ECD4C8] bg-[var(--ap-violet-soft)] hover:-translate-y-px';
const BTN_GHOST = 'border-line bg-transparent text-ink hover:-translate-y-px hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]';
const BTN_SM = 'h-[34px] px-[13px] text-[12.5px] gap-[5px]';
const SEND_BTN = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] w-[46px] h-[46px] px-0 flex-none rounded-[14px] border border-transparent text-[#1A110B] dark:text-[#150D09] bg-[image:var(--ap-grad)] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] active:scale-[.97] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:scale-100 disabled:translate-y-0 aria-disabled:opacity-[.52] aria-disabled:cursor-not-allowed [transition:transform_.16s_ease,box-shadow_.16s_ease] enabled:[box-shadow:0_10px_20px_-12px_rgba(219,133,101,.8)] enabled:hover:-translate-y-[2px] enabled:hover:scale-[1.03]';

const CARD = 'relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] [box-shadow:var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';

const CHIP = 'inline-flex items-center gap-[5px] h-6 px-[9px] rounded-full text-[11px] font-bold tracking-[.01em] whitespace-nowrap bg-[var(--ap-slate-soft)] text-muted border border-transparent';
const CHIP_TONE = {
  ok: 'bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]',
  warn: 'bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]',
  bad: 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)]',
  slate: '',
};
const CHIP_DOT = "before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current";
const CHIP_THREAD = 'flex-none h-5 px-[7px] text-[9.5px]';

const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const HEAD = 'flex items-end justify-between gap-[14px] flex-wrap mb-[18px] [@media(max-width:720px)]:items-start';
const HEAD_ACTS = 'flex items-center gap-[6px] flex-wrap [@media(max-width:720px)]:w-full';

const SUPPORT = 'grid grid-cols-[minmax(250px,320px)_minmax(0,1fr)] gap-[14px] items-stretch h-[min(730px,calc(100dvh-190px))] min-h-[540px] [@media(max-width:960px)]:grid-cols-1 [@media(max-width:960px)]:h-auto [@media(max-width:960px)]:min-h-0';
const THREADS = 'flex flex-col overflow-hidden p-0 min-h-0 [@media(max-width:960px)]:max-h-[300px]';
const THREADS_HEAD = 'p-[10px] border-b border-line flex-none';
const SEG = 'relative inline-flex items-center gap-[3px] p-1 rounded-[13px] bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] border border-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full';
const SEG_BTN = 'relative overflow-hidden inline-flex items-center gap-[6px] h-[34px] px-[14px] rounded-[10px] border-0 bg-transparent text-muted text-[12.5px] font-[650] cursor-pointer whitespace-nowrap [transition:transform_.15s_ease,color_.18s_ease,background_.18s_ease,box-shadow_.18s_ease] hover:text-ink active:scale-[.97] flex-1 justify-center h-8 px-2 text-[11.5px] gap-1';
const SEG_ON = 'text-ink bg-surface [box-shadow:0_4px_12px_-6px_rgba(46,30,20,.28),0_0_0_1px_var(--ap-border)]';
const SEG_N = 'text-[10.5px] font-[750] py-px px-[6px] rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_8%,transparent)]';
const THREAD_LIST = 'flex-1 overflow-y-auto p-[6px] flex flex-col gap-[2px] [scrollbar-width:thin]';

const THREAD = 'flex items-start gap-[9px] w-full px-[9px] py-[10px] border-0 rounded-[14px] bg-transparent text-ink cursor-pointer text-left [transition:background_.15s]';
const THREAD_HOVER = 'hover:bg-[color-mix(in_srgb,var(--ap-ink)_4.5%,transparent)]';
const THREAD_ON = 'bg-[var(--ap-grad-soft)] [box-shadow:inset_0_0_0_1px_color-mix(in_srgb,var(--ap-violet)_24%,transparent)]';
const THREAD_AV = 'w-[34px] h-[34px] rounded-[11px] flex-none grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]';
const THREAD_TX = 'flex-1 min-w-0 flex flex-col gap-[2px]';
const THREAD_B = 'flex items-center gap-[5px] text-[12.5px] font-[680] whitespace-nowrap overflow-hidden text-ellipsis';
const THREAD_SMALL = 'text-[11px] text-muted whitespace-nowrap overflow-hidden text-ellipsis';
const THREAD_EM = 'not-italic text-[10px] text-[color:var(--dim,#AF8170)] whitespace-nowrap overflow-hidden text-ellipsis';
const NAV_BADGE = 'min-w-[20px] h-5 px-[6px] rounded-full grid place-items-center text-[10.5px] font-[750] text-white bg-[linear-gradient(135deg,#E87070,#E5407A)]';

const EMPTY = 'flex flex-col items-center justify-center text-center gap-[7px] p-[36px_20px]';
const EMPTY_ICO = 'w-14 h-14 rounded-[18px] grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-grad-soft)] mb-1';
const EMPTY_B = 'text-[15px] font-bold';
const EMPTY_P = 'text-[12.5px] text-muted max-w-[360px] leading-[1.55]';

const CONVO = 'flex flex-col overflow-hidden p-0 min-h-0 [@media(max-width:960px)]:h-[min(600px,calc(100dvh-170px))] [@media(max-width:960px)]:min-h-[460px]';
const CONVO_HEAD = 'flex items-center gap-[10px] flex-wrap px-[14px] py-3 border-b border-line bg-[color-mix(in_srgb,var(--surface,#fff)_65%,transparent)] flex-none [@media(max-width:560px)]:gap-[6px]';
const CONVO_B = 'block text-[13.5px] font-[710]';
const CONVO_SMALL = 'block text-[11px] text-muted mt-px';
const CONVO_LOG = 'flex-1 overflow-y-auto p-[14px] flex flex-col gap-[10px] bg-[color-mix(in_srgb,var(--ap-ink)_2%,transparent)] [scrollbar-width:thin]';
const MSG = 'flex max-w-[84%] [@media(max-width:560px)]:max-w-[94%]';
const MSG_MEMBER = 'self-start';
const MSG_STAFF = 'self-end';
const MSG_BUBBLE = 'flex flex-col gap-1 px-3 py-[9px] rounded-[15px_15px_15px_5px] bg-[color-mix(in_srgb,var(--surface,#fff)_88%,transparent)] border border-line [box-shadow:var(--ap-shadow-sm)] text-ink text-[12.5px] leading-[1.5] whitespace-pre-wrap break-words';
const MSG_BUBBLE_STAFF = 'rounded-[15px_15px_5px_15px] border-[color-mix(in_srgb,var(--ap-violet)_22%,transparent)] bg-[linear-gradient(135deg,rgba(213,113,76,.16),rgba(212,155,126,.18))]';
const MSG_META = 'text-[9.5px] font-[750] uppercase tracking-[.05em] text-muted';

const CONVO_FORM = 'flex-none flex flex-col gap-[6px] p-[10px_12px_12px] border-t border-line bg-[color-mix(in_srgb,var(--surface,#fff)_65%,transparent)]';
const QUICK_REPLY = 'h-7 px-[10px] rounded-full border border-line bg-transparent text-muted text-[10.5px] font-[650] cursor-pointer whitespace-nowrap max-w-full overflow-hidden text-ellipsis [transition:.15s] hover:text-[color:var(--ap-violet)] hover:border-[color-mix(in_srgb,var(--ap-violet)_38%,transparent)] hover:bg-[var(--ap-violet-soft)]';
const CHAT_INPUT = 'flex items-end gap-2';
const CHAT_TEXTAREA = 'flex-1 min-w-0 h-[54px] min-h-[54px] resize-none px-3 py-[10px] rounded-[14px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13px] font-[550] leading-[1.5] outline-none [transition:border-color_.16s_ease,box-shadow_.16s_ease] placeholder:text-[color:var(--dim,#B78E80)] placeholder:font-[450] focus:border-[var(--ap-violet)] focus:[box-shadow:0_0_0_3px_var(--ap-violet-soft)] focus:outline-none';
const MINI_NOTE = 'text-[11px] leading-[1.5] text-muted';

const BANNER = 'flex items-start gap-[10px] px-[14px] py-3 rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border border-transparent [animation:ap-fade-in_.25s_ease_both]';
const BANNER_BAD = 'bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]';
const BANNER_SVG = 'flex-none mt-px';

export default function SupportTab({ data, act, notify }) {
  const threads = data.support || [];
  const [selectedId, setSelectedId] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [filter, setFilter] = useState('open');
  const logRef = useRef(null);

  useEffect(() => {
    if (!threads.length) { setSelectedId(null); return; }
    if (!selectedId || !threads.some((t) => t.id === selectedId)) setSelectedId(threads[0].id);
  }, [threads, selectedId]);

  const visible = useMemo(() => {
    if (filter === 'all') return threads;
    if (filter === 'unread') return threads.filter((t) => t.admin_unread > 0);
    if (filter === 'closed') return threads.filter((t) => t.status === 'closed');
    return threads.filter((t) => t.status === 'open');
  }, [threads, filter]);

  const selected = threads.find((t) => t.id === selectedId) || null;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [selected?.id, selected?.messages?.length]);

  useEffect(() => {
    setText('');
    setFormError('');
  }, [selectedId]);

  async function selectThread(t) {
    setSelectedId(t.id);
    if (t.admin_unread > 0) {
      try { await act({ action: 'support.read', userId: t.user_id }); } catch {}
    }
  }

  async function send(e) {
    e.preventDefault();
    if (busy || !selected) return;
    const body = text.trim();
    if (!body) { setFormError('Write a reply first.'); return; }
    setFormError('');
    setBusy(true);
    try {
      await act({ action: 'support.reply', userId: selected.user_id, body }, 'Reply sent');
      setText('');
    } catch (err) {
      setFormError(err.message || 'Could not send reply.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus() {
    if (statusBusy || !selected) return;
    const next = selected.status === 'closed' ? 'open' : 'closed';
    setStatusBusy(true);
    try {
      await act({ action: 'support.status', userId: selected.user_id, status: next }, next === 'closed' ? 'Thread closed' : 'Thread reopened');
    } catch (err) {
      notify(err.message || 'Could not update thread.', 'error');
    } finally {
      setStatusBusy(false);
    }
  }

  const openCount = threads.filter((t) => t.status === 'open').length;
  const unreadCount = threads.filter((t) => t.admin_unread > 0).length;

  return (
    <div className="flex flex-col">
      <div className={HEAD}>
        <div className="min-w-0">
          <span className={EYEBROW}><Icon name="support" size={13} /> Help desk</span>
          <h1 className="text-[clamp(25px,2.8vw,33px)] leading-[1.1] font-[760] tracking-[-.035em] mt-2 mb-[6px]">Support</h1>
          <p className={SUB}>Read member messages, reply as EmotradeX Support and close or reopen threads. Replies notify the member instantly.</p>
        </div>
        <div className={HEAD_ACTS}>
          <span className={cn(CHIP, CHIP_TONE.warn)}>{openCount} open</span>
          {unreadCount > 0 ? <span className={cn(CHIP, CHIP_TONE.bad)}>{unreadCount} unread</span> : <span className={cn(CHIP, CHIP_TONE.ok)}>Inbox clear</span>}
        </div>
      </div>

      <div className={SUPPORT}>
        <aside className={cn(CARD, THREADS)}>
          <div className={THREADS_HEAD}>
            <div className={SEG} role="tablist" aria-label="Filter threads">
              {[
                { id: 'open', label: 'Open', n: openCount },
                { id: 'unread', label: 'Unread', n: unreadCount },
                { id: 'closed', label: 'Closed', n: threads.filter((t) => t.status === 'closed').length },
                { id: 'all', label: 'All', n: threads.length },
              ].map((f) => (
                <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} className={cn(SEG_BTN, filter === f.id ? SEG_ON : 'hover:text-ink')} onClick={() => setFilter(f.id)}>
                  {f.label}<span className={SEG_N}>{f.n}</span>
                </button>
              ))}
            </div>
          </div>
          <div className={THREAD_LIST}>
            {visible.length ? visible.map((t) => {
              const last = t.messages?.[t.messages.length - 1];
              return (
                <button key={t.id} type="button" className={cn(THREAD, selectedId === t.id ? THREAD_ON : THREAD_HOVER)} onClick={() => selectThread(t)}>
                  <span className={THREAD_AV}><Icon name="user" size={17} /></span>
                  <span className={THREAD_TX}>
                    <b className={THREAD_B}>{t.full_name || nicePhone(t.username)} {t.admin_unread > 0 ? <span className={NAV_BADGE}>{t.admin_unread > 9 ? '9+' : t.admin_unread}</span> : null}</b>
                    <small className={THREAD_SMALL}>{last ? String(last.body || '').replace(/^\[Auto\]\s*/, '').slice(0, 64) : 'No messages yet'}</small>
                    <em className={THREAD_EM}>{nicePhone(t.username)} · {timeAgo(t.last_message_at)}</em>
                  </span>
                  <span className={cn(CHIP, t.status === 'closed' ? CHIP_TONE.slate : CHIP_TONE.ok, CHIP_THREAD)} style={{ height: 20, fontSize: 9.5 }}>{t.status === 'closed' ? 'Closed' : 'Open'}</span>
                </button>
              );
            }) : (
              <div className={EMPTY} style={{ padding: '28px 14px' }}>
                <span className={EMPTY_ICO}><Icon name="support" size={24} /></span>
                <b className={EMPTY_B}>{filter === 'all' ? 'No support threads yet' : 'Nothing here'}</b>
                <p className={EMPTY_P}>{filter === 'all' ? 'When a member sends a message from the Support page, their thread appears here.' : 'Try another filter to see other conversations.'}</p>
                {filter !== 'all' ? <button type="button" className={cn(BTN_BASE, BTN_SOFT, BTN_SM, 'mt-2')} onClick={() => setFilter('all')}>View all threads</button> : null}
              </div>
            )}
          </div>
        </aside>

        <section className={cn(CARD, CONVO)}>
          {selected ? (
            <>
              <div className={CONVO_HEAD}>
                <span className={THREAD_AV}><Icon name="user" size={18} /></span>
                <div className="flex-1 min-w-0" style={{ flex: 1, minWidth: 0 }}>
                  <b className={CONVO_B}>{selected.full_name || nicePhone(selected.username)}</b>
                  <small className={CONVO_SMALL}>{nicePhone(selected.username)} · thread opened {fmtDateTime(selected.created_at)}</small>
                </div>
                <span className={cn(CHIP, selected.status === 'closed' ? CHIP_TONE.slate : CHIP_TONE.ok, CHIP_DOT)}>{selected.status === 'closed' ? 'Closed' : 'Open'}</span>
                <button type="button" className={cn(BTN_BASE, selected.status === 'closed' ? BTN_SOFT : BTN_GHOST, BTN_SM, '[@media(max-width:560px)]:w-full')} onClick={toggleStatus} disabled={statusBusy}>
                  {statusBusy ? <Spinner label="" small /> : <Icon name={selected.status === 'closed' ? 'refresh' : 'check'} size={14} />} {selected.status === 'closed' ? 'Reopen thread' : 'Mark closed'}
                </button>
              </div>

              <div className={CONVO_LOG} ref={logRef}>
                {selected.messages?.length ? selected.messages.map((m) => {
                  const mine = m.sender === 'support';
                  const auto = /^\[Auto\]/.test(String(m.body || ''));
                  return (
                    <div key={m.id} className={cn(MSG, mine ? MSG_STAFF : MSG_MEMBER)}>
                      <div className={cn(MSG_BUBBLE, mine && MSG_BUBBLE_STAFF)}>
                        <span className={MSG_META}>{mine ? (auto ? 'Auto-reply' : 'Support') : (selected.full_name || selected.username)} · {fmtDateTime(m.created_at)}</span>
                        <span>{String(m.body || '').replace(/^\[Auto\]\s*/, '')}</span>
                      </div>
                    </div>
                  );
                }) : (
                  <div className={EMPTY} style={{ padding: '30px 14px' }}>
                    <b className={EMPTY_B}>No messages in this thread</b>
                    <p className={EMPTY_P}>Send the first reply below.</p>
                  </div>
                )}
              </div>

              <form className={CONVO_FORM} onSubmit={send}>
                <div className="flex gap-[5px] flex-wrap">
                  {QUICK_REPLIES.map((qr) => (
                    <button key={qr} type="button" className={QUICK_REPLY} onClick={() => setText(qr)} title={qr}>{qr.length > 38 ? `${qr.slice(0, 36)}…` : qr}</button>
                  ))}
                </div>
                {formError ? <div className={cn(BANNER, BANNER_BAD)} style={{ marginBottom: 8 }}><Icon name="warning" size={16} className={BANNER_SVG} /><span>{formError}</span></div> : null}
                <div className={CHAT_INPUT}>
                  <textarea className={CHAT_TEXTAREA} rows={2} maxLength={2000} placeholder={`Reply to ${selected.full_name || nicePhone(selected.username)}…`} value={text} onChange={(e) => { setText(e.target.value); setFormError(''); }} aria-label="Reply to member" />
                  <button type="submit" className={SEND_BTN} disabled={busy || !text.trim()} aria-label="Send reply">
                    {busy ? <Spinner label="" small /> : <Icon name="send" size={18} />}
                  </button>
                </div>
                <span className={MINI_NOTE}>Replies are sent as “Support” with a notification to the member. Press Enter with Ctrl/⌘ to send quickly.</span>
              </form>
            </>
          ) : (
            <EmptyState icon="support" title="Select a conversation" text="Choose a support thread on the left to read messages and reply. Members start threads from their Support page." />
          )}
        </section>
      </div>
    </div>
  );
}
