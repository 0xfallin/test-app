'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import { useApi, api, toast, ErrorBox, PageHead, Spinner } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { fmtDateTime, timeAgo } from '../../../lib/format.js';
import useIsMobile from '../../../components/useIsMobile.js';
import SupportMobile from '../../../components/mobile/SupportMobile.js';

const QUICK = [
  'How do I top up?',
  'How do withdrawals work?',
  'How do robots pay?',
  'How do I invite friends?',
  'I forgot my password',
];


const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_PRIMARY = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!`;
const BTN_GHOST_SM = `${BTN_BASE} bg-transparent! ${BTN_SM}`;

const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_SLATE = `${CHIP} bg-[var(--ap-slate-soft)] text-muted`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const CHIP_DOT = `before:content-[''] before:w-[6px] before:h-[6px] before:rounded-full before:bg-current`;

const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_LG = `${CARD} p-[24px] max-[560px]:p-[16px]`;
const CARD_TINT = `${CARD_LG} bg-[linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)]`;
const BANNER = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_BAD = `${BANNER} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;

const SUPPORT_GRID = `grid grid-cols-[minmax(0,1.32fr)_minmax(260px,.68fr)] gap-4 items-start max-[960px]:grid-cols-1`;
const CHAT = `${CARD} flex flex-col overflow-hidden h-[min(680px,calc(100dvh-190px))] min-h-[480px] max-[960px]:h-[min(600px,calc(100dvh-200px))] max-[560px]:min-h-[440px] max-[560px]:h-[min(560px,calc(100dvh-200px))] shadow-[var(--ap-shadow)]`;
const CHAT_HEAD = `flex items-center gap-[10px] px-4 py-[13px] border-b border-line bg-[linear-gradient(120deg,color-mix(in_srgb,var(--ap-violet)_9%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan,#C3562E)_7%,var(--surface,#fff)))] [&>div>b]:block [&>div>b]:text-[13.5px] [&>div>b]:font-[720] [&>div>small]:block [&>div>small]:text-[11px] [&>div>small]:text-muted [&>div>small]:mt-px`;
const CHAT_AVATAR = `w-10 h-10 rounded-[14px] flex-none grid place-items-center text-white bg-[linear-gradient(135deg,#D16239,#CF8F6F)] shadow-[0_10px_18px_-10px_rgba(219,133,101,.8)] [animation:ap-float-soft_3.2s_ease-in-out_infinite]`;
const CHAT_ONLINE = `inline-flex items-center gap-[5px] [&_i]:w-[6px] [&_i]:h-[6px] [&_i]:rounded-full [&_i]:bg-[#3AA76D] [&_i]:shadow-[0_0_0_3px_rgba(34,197,94,.18)] [&_i]:[animation:ap-soft-pulse_2s_ease-in-out_infinite]`;
const CHAT_LOG = `flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-[color-mix(in_srgb,var(--ap-ink)_2%,transparent)] [scrollbar-width:thin]`;
const CHAT_WELCOME = `m-auto max-w-[420px] flex flex-col items-center text-center gap-2 py-[10px] [animation:ap-pop-in_.42s_cubic-bezier(.16,1.1,.3,1)_both] [&>b]:text-[16px] [&>b]:font-[730] [&>b]:tracking-[-.02em]`;
const CHAT_WELCOME_IC = `w-[58px] h-[58px] rounded-[18px] grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-grad-soft)] mb-[2px]`;
const CHAT_QUICK = `flex flex-wrap justify-center gap-[6px] mt-1`;
const CHAT_QUICK_COL = `${CHAT_QUICK} flex-col items-stretch justify-start mt-0`;
const CHAT_Q = `relative overflow-hidden inline-flex items-center justify-between gap-2 px-3 py-2 rounded-[12px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_78%,transparent)] text-ink text-[12px] font-[600] leading-[1.35] cursor-pointer text-left [transition:.15s] hover:border-[color-mix(in_srgb,var(--ap-violet)_40%,transparent)] hover:text-[color:var(--ap-violet)] hover:bg-[var(--ap-violet-soft)] active:scale-[.97] [&_svg]:flex-none [&_svg]:text-muted [animation:ap-card-in_.38s_cubic-bezier(.16,1,.3,1)_both] [animation-delay:calc(var(--i,0)*45ms)]`;
const MSG = `flex items-end gap-2 max-w-[86%] max-[560px]:max-w-[94%] [animation:ap-pop-in_.3s_cubic-bezier(.16,1.1,.3,1)_both]`;
const MSG_THEM = `${MSG} self-start`;
const MSG_ME = `${MSG} self-end flex-row-reverse`;
const MSG_AV = `w-7 h-7 rounded-full flex-none grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]`;
const MSG_COL = `flex flex-col gap-[3px] min-w-0`;
const MSG_COL_ME = `${MSG_COL} items-end`;
const MSG_BUBBLE = `px-[13px] py-[10px] rounded-[16px_16px_16px_5px] bg-[color-mix(in_srgb,var(--surface,#fff)_88%,transparent)] border border-line shadow-sm text-ink text-[12.5px] leading-[1.55] whitespace-pre-wrap [word-break:break-word]`;
const MSG_BUBBLE_ME = `${MSG_BUBBLE} rounded-[16px_16px_5px_16px] border-[color-mix(in_srgb,var(--ap-violet)_22%,transparent)] bg-[linear-gradient(135deg,rgba(213,113,76,.16),rgba(212,155,126,.18))]`;
const MSG_TAG = `block text-[9.5px] font-[750] uppercase tracking-[.06em] text-[color:var(--ap-violet)] mb-[3px]`;
const MSG_TIME = `text-[10px] text-muted px-[2px]`;
const TYPING_ROW = `flex items-end gap-2 [animation:ap-pop-in_.25s_ease_both]`;
const TYPING_BUB = `inline-flex items-center gap-1 px-[14px] py-3 rounded-[16px_16px_16px_5px] bg-[color-mix(in_srgb,var(--surface,#fff)_88%,transparent)] border border-line shadow-sm [&_i]:w-[6px] [&_i]:h-[6px] [&_i]:rounded-full [&_i]:bg-muted [&_i]:[animation:ap-typing_1.1s_ease-in-out_infinite] [&_i:nth-child(2)]:[animation-delay:.15s] [&_i:nth-child(3)]:[animation-delay:.3s]`;
const CHAT_FORM = `flex flex-col gap-[6px] px-[14px] pb-[13px] pt-[11px] border-t border-line bg-[color-mix(in_srgb,var(--surface,#fff)_65%,transparent)]`;
const CHAT_INPUT = `flex items-end gap-2`;
const TEXTAREA = `flex-1 h-[54px] min-h-[54px] resize-none px-3 py-[10px] text-[13px] rounded-[14px] border border-line bg-[color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink font-[550] outline-none [transition:border-color_.16s_ease,box-shadow_.16s_ease] placeholder:text-dim placeholder:font-[450] focus:outline-none focus:border-[var(--ap-violet)] focus:shadow-[0_0_0_3px_var(--ap-violet-soft)]`;
const CHAT_SEND = `${BTN_PRIMARY} w-[46px] h-[46px] p-0 flex-none rounded-[14px] [transition:transform_.16s_ease,box-shadow_.16s_ease] enabled:shadow-[0_10px_20px_-12px_rgba(219,133,101,.8)] enabled:hover:[transform:translateY(-2px)_scale(1.03)]!`;

const LIST = `flex flex-col`;
const ROW = `group flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 first:pt-[2px] last:pb-[2px] last:border-b-0`;
const ROW_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-base [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]`;
const ROW_IC_TONES = {
  sky: `${ROW_IC} bg-[var(--ap-sky-soft)] text-[color:var(--ap-sky)]`,
  violet: `${ROW_IC} bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`,
  gold: `${ROW_IC} bg-[var(--ap-gold-soft)] text-[color:var(--ap-gold)]`,
  mint: `${ROW_IC} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`,
};
const ROW_TX = `flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:truncate [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:truncate`;

function cleanBody(m) {
  return String(m.body || '').replace(/^\[Auto\]\s*/, '');
}

function SupportDesktop() {
  const { data, loading, error, reload, setData } = useApi('/api/support');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [typing, setTyping] = useState(false);
  const logRef = useRef(null);
  const typingTimer = useRef(null);

  const messages = data?.messages || [];
  const thread = data?.thread;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing]);

  useEffect(() => () => { if (typingTimer.current) clearTimeout(typingTimer.current); }, []);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;

  async function send(bodyText) {
    const body = String(bodyText ?? text).trim();
    if (!body || sending) return;
    setSending(true);
    setSendError('');
    setTyping(true);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    try {
      const res = await api('/api/support', { method: 'POST', body: { message: body } });
      const hasAutoReply = (res.messages || []).some((m) => m.sender === 'support');
      const delay = hasAutoReply ? 420 : 0;
      await new Promise((r) => { typingTimer.current = setTimeout(r, delay); });
      setData({ ok: true, thread: res.thread, messages: res.messages || [] });
      setText('');
    } catch (err) {
      setSendError(err.message || 'Could not send your message.');
      toast(err.message || 'Could not send your message.', 'error');
    } finally {
      setTyping(false);
      setSending(false);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    send();
  }

  return (
    <div>
      <PageHead
        icon="support"
        eyebrow="We’re here to help"
        title="Support"
        sub="Questions about top-ups, withdrawals, robots or your account? Send us a message — our team typically replies within a few minutes during PH hours."
        actions={<Link href="/app/activity" className={BTN_GHOST_SM}><Icon name="activity" size={15} /> View activity</Link>}
      />

      <div className={SUPPORT_GRID}>
        <div className={CHAT}>
          <div className={CHAT_HEAD}>
            <span className={CHAT_AVATAR}><Icon name="support" size={20} /></span>
            <div className="flex-1 min-w-0">
              <b>EmotradeX Support</b>
              <small className={CHAT_ONLINE}><i /> Online · usually replies in minutes</small>
            </div>
            <span className={`${thread?.status === 'closed' ? CHIP_SLATE : CHIP_OK} ${CHIP_DOT}`}>{thread?.status === 'closed' ? 'Closed' : 'Open'}</span>
          </div>

          <div className={CHAT_LOG} ref={logRef}>
            {!messages.length ? (
              <div className={CHAT_WELCOME}>
                <span className={CHAT_WELCOME_IC}><Icon name="support" size={28} /></span>
                <b>Hi there! How can we help?</b>
                <p className={MINI_NOTE}>Start a conversation below, or pick a common question. Our auto-assistant answers instantly and a teammate can follow up.</p>
                <div className={CHAT_QUICK}>
                  {QUICK.map((q, i) => (
                    <button key={q} type="button" className={CHAT_Q} style={{ '--i': i }} onClick={() => send(q)}>{q}</button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, i) => {
                const mine = m.sender === 'member';
                const auto = /^\[Auto\]/.test(String(m.body || ''));
                return (
                  <div key={m.id || `${m.created_at}-${m.sender}`} className={mine ? MSG_ME : MSG_THEM} style={{ '--i': i }}>
                    {!mine ? <span className={MSG_AV}><Icon name="support" size={15} /></span> : null}
                    <div className={mine ? MSG_COL_ME : MSG_COL}>
                      <div className={mine ? MSG_BUBBLE_ME : MSG_BUBBLE}>
                        {auto ? <span className={MSG_TAG}>Auto-reply</span> : null}
                        <span>{cleanBody(m)}</span>
                      </div>
                      <small className={MSG_TIME}>{mine ? 'You' : 'Support'} · {fmtDateTime(m.created_at)}</small>
                    </div>
                  </div>
                );
              })
            )}
            {typing ? (
              <div className={TYPING_ROW} aria-label="Support is typing">
                <span className={MSG_AV}><Icon name="support" size={15} /></span>
                <span className={TYPING_BUB}><i /><i /><i /></span>
              </div>
            ) : null}
          </div>

          <form className={CHAT_FORM} onSubmit={onSubmit}>
            {sendError ? <div className={`${BANNER_BAD} mb-2`}><Icon name="warning" size={16} /><span>{sendError}</span></div> : null}
            <div className={CHAT_INPUT}>
              <textarea
                className={TEXTAREA} rows={2} maxLength={2000} placeholder="Type your message…" value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                aria-label="Message to support"
              />
              <button type="submit" className={CHAT_SEND} disabled={sending || !text.trim()} aria-label="Send message">
                {sending ? <Spinner label="" small /> : <Icon name="send" size={18} />}
              </button>
            </div>
            <span className={MINI_NOTE}>Press Enter to send · Shift + Enter for a new line</span>
          </form>
        </div>

        <aside className="flex flex-col gap-4">
          <div className={CARD_LG}>
            <div className={CARD_H}><h3><Icon name="spark" size={17} /> Quick questions</h3></div>
            <div className={CHAT_QUICK_COL}>
              {QUICK.map((q, i) => (
                <button key={q} type="button" className={CHAT_Q} style={{ '--i': i }} onClick={() => send(q)} disabled={sending}>
                  {q} <Icon name="chevronRight" size={14} />
                </button>
              ))}
            </div>
          </div>
          <div className={CARD_TINT}>
            <div className={CARD_H}><h3><Icon name="info" size={17} /> Helpful shortcuts</h3></div>
            <div className={LIST}>
              <Link href="/app/topup" className={ROW}><span className={ROW_IC_TONES.sky}><Icon name="topup" size={17} /></span><span className={ROW_TX}><b>Top up wallet</b><small>GCash, QR Ph, Maya or GoTyme</small></span><Icon name="chevronRight" size={15} /></Link>
              <Link href="/app/withdraw" className={ROW}><span className={ROW_IC_TONES.violet}><Icon name="withdraw" size={17} /></span><span className={ROW_TX}><b>Withdraw funds</b><small>Send to your payout wallet</small></span><Icon name="chevronRight" size={15} /></Link>
              <Link href="/app/account/password" className={ROW}><span className={ROW_IC_TONES.gold}><Icon name="key" size={17} /></span><span className={ROW_TX}><b>Change password</b><small>Account security</small></span><Icon name="chevronRight" size={15} /></Link>
              <Link href="/app/activity" className={ROW}><span className={ROW_IC_TONES.mint}><Icon name="activity" size={17} /></span><span className={ROW_TX}><b>Review activity</b><small>Every wallet transaction</small></span><Icon name="chevronRight" size={15} /></Link>
            </div>
          </div>
          {thread?.last_message_at ? (
            <div className={MINI_NOTE}>Last update: {timeAgo(thread.last_message_at)} · thread opened {fmtDateTime(thread.created_at)}</div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

export default function SupportPage() {
  const isMobile = useIsMobile();
  return isMobile ? <SupportMobile /> : <SupportDesktop />;
}
