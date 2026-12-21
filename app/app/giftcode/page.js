'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import { useApi, api, toast, publishBalance, celebrate, ErrorBox, PageHead, Spinner, EmptyState, AnimatedNumber } from '../../../components/ui.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';
import { peso, fmtDateTime } from '../../../lib/format.js';
import useIsMobile from '../../../components/useIsMobile.js';
import GiftCodeMobile from '../../../components/mobile/GiftCodeMobile.js';

const BOXES = 8;

const BTN = 'relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color:color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!';
const BTN_PRIMARY = 'text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!';
const BTN_GHOST = 'bg-transparent!';
const BTN_SM = 'h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!';
const CARD = 'relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-[var(--ap-shadow-sm)] [transition:box-shadow_.22s_ease]';
const PAD = 'p-[20px] max-[560px]:p-[16px]';
const PAD_LG = 'p-[24px] max-[560px]:p-[16px]';
const TINT = '[background:linear-gradient(145deg,color-mix(in_srgb,var(--ap-violet)_8%,var(--surface,#fff)),color-mix(in_srgb,var(--ap-cyan)_7%,var(--surface,#fff)))]!';
const EYEBROW = 'inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] dark:text-[#E9CCBE] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full';
const SUB = 'text-[13.5px] leading-[1.55] text-muted max-w-[640px]';
const CARD_H = 'flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]';
const FIELD = 'flex flex-col gap-[6px] min-w-0 [&>label]:flex [&>label]:items-center [&>label]:justify-between [&>label]:gap-[8px] [&>label]:text-[12px] [&>label]:font-[700] [&>label]:text-muted [&>label]:tracking-[.01em]';
const INPUT = 'w-full h-[46px] px-[14px] rounded-[13px] border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[14px] font-[550] outline-none [transition:border-color_.15s,box-shadow_.15s] placeholder:text-dim placeholder:font-[450] focus:outline-none focus:border-[color:var(--ap-violet)] focus:shadow-[0_0_0_3px_var(--ap-violet-soft)]';
const GIFT_INPUT = `${INPUT} h-[50px]! flex-1 min-w-0 font-mono text-[18px]! font-[760]! tracking-[.12em] uppercase placeholder:text-[15px]! placeholder:tracking-[.04em] placeholder:font-[500]! placeholder:normal-case!`;
const GIFT_GRID = 'grid grid-cols-[minmax(0,1.15fr)_minmax(270px,.85fr)] gap-[16px] items-start mb-[4px] max-[960px]:grid-cols-1';
const GIFT_HERO = `${CARD} ${PAD_LG} relative overflow-hidden [background:radial-gradient(80%_110%_at_100%_0%,rgba(255,194,58,.14),transparent_55%),radial-gradient(70%_100%_at_0%_100%,rgba(212,155,126,.14),transparent_55%),var(--ap-card-bg)]!`;
const GIFT_ART = 'relative right-[22px] top-[20px] w-[112px] h-[112px] pointer-events-none max-[760px]:w-[84px] max-[760px]:h-[84px] max-[760px]:right-[14px] max-[760px]:top-[14px]';
const GIFT_ART_IC = 'absolute inset-0 rounded-[30px] grid place-items-center text-white bg-[linear-gradient(135deg,#D16239,#CF8F6F)] shadow-[0_22px_40px_-20px_rgba(217,126,93,.75)] [transform:rotate(-9deg)] max-[760px]:rounded-[24px] max-[760px]:[&_svg]:w-[34px] max-[760px]:[&_svg]:h-[34px]';
const GIFT_ORB = 'absolute w-[28px] h-[28px] rounded-full grid place-items-center text-[12px] font-[800] text-[#5A3600] [background:var(--ap-grad-gold)] border-2 border-white shadow-[0_8px_14px_-6px_rgba(160,100,0,.6)]';
const GIFT_FORM = 'flex items-center gap-[8px] mt-[2px] max-[560px]:flex-wrap';
const GIFT_BOXES = 'flex gap-[6px] mb-[10px] cursor-text max-[480px]:gap-[4px]';
const GIFT_BOX = 'flex-1 min-w-0 h-[52px] rounded-[14px] grid place-items-center bg-surface border-[1.5px] border-[color-mix(in_srgb,var(--ap-ink)_12%,transparent)] font-mono text-[20px] font-[780] text-ink [transition:transform_.16s_ease,border-color_.16s_ease,box-shadow_.16s_ease,background_.16s_ease] max-[480px]:h-[44px] max-[480px]:text-[17px] max-[480px]:rounded-[11px]';
const GIFT_BOX_FILLED = 'border-[color:color-mix(in_srgb,var(--ap-violet)_45%,transparent)]! bg-[color:color-mix(in_srgb,var(--ap-violet)_5%,var(--surface,#fff))]! [animation:ap-box-pop_.28s_cubic-bezier(.16,1.3,.3,1)_both]';
const GIFT_BOX_ON = 'border-[color:var(--ap-violet)]! shadow-[0_0_0_3px_var(--ap-violet-soft)]! [transform:translateY(-2px)]';
const BANNER = 'flex items-start gap-[10px] px-[14px] py-[12px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border border-transparent [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px';
const BANNER_BAD = 'bg-[var(--ap-red-soft)]! text-[color:var(--ap-red)]! border-[color:color-mix(in_srgb,var(--ap-red)_22%,transparent)]!';
const BANNER_OK = 'bg-[var(--ap-green-soft)]! text-[color:var(--ap-green)]! border-[color:color-mix(in_srgb,var(--ap-green)_22%,transparent)]!';
const MINI_NOTE = 'text-[11px] leading-[1.5] text-muted';
const LINK = 'inline-flex items-center gap-[4px] font-[650] text-[color:var(--ap-violet)] dark:text-[#E8CABB] text-[13px] cursor-pointer bg-transparent border-0 p-0 hover:underline hover:underline-offset-[3px]';
const GIFT_WALLET_ROW = 'flex items-center justify-between gap-[10px] flex-wrap [&>b]:text-[32px] [&>b]:font-[790] [&>b]:tracking-[-.04em] [&>b]:tabular-nums';
const GIFT_CODE_CHIP = 'inline-flex items-center gap-[6px] px-[10px] py-[5px] rounded-[10px] bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] text-[11px] font-[700]';
const GIFT_PRIZE_TAG = 'inline-flex items-center gap-[5px] px-[9px] py-[4px] rounded-full bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] text-[10px] font-[750] mt-[2px]';
const LIST = 'flex flex-col';
const ROW = 'group flex items-center gap-[12px] px-[2px] py-[13px] border-b [border-bottom-color:color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 last:border-b-0 last:pb-[2px] first:pt-[2px]';
const ROW_IC = 'w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-[16px] bg-[var(--ap-slate-soft)] text-muted [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]';
const ROW_IC_MINT = 'bg-[var(--ap-green-soft)]! text-[color:var(--ap-green)]!';
const ROW_IC_PINK = 'bg-[var(--ap-pink-soft)]! text-[color:var(--ap-pink)]!';
const ROW_IC_VIOLET = 'bg-[var(--ap-violet-soft)]! text-[color:var(--ap-violet)]!';
const ROW_IC_SKY = 'bg-[var(--ap-sky-soft)]! text-[color:var(--ap-sky)]!';
const ROW_TX = 'flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:whitespace-nowrap [&_b]:overflow-hidden [&_b]:text-ellipsis [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis';
const ROW_AMT = 'text-right flex-none flex flex-col gap-[2px] [&_b]:text-[13.5px] [&_b]:font-[720] [&_b]:tabular-nums [&_small]:text-[10.5px] [&_small]:text-muted';
const AMT_POS = 'text-[color:var(--ap-green)]';
const MONO = 'font-mono tabular-nums';
const SECTION_HEAD = 'flex items-center justify-between gap-[12px] mt-[22px] mb-[12px] flex-wrap [&_h2]:text-[17px] [&_h2]:font-[720] [&_h2]:tracking-[-.02em] [&_h2]:flex [&_h2]:items-center [&_h2]:gap-[8px] [&_h3]:text-[17px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[8px]';

function GiftCodeDesktop() {
  const { data, loading, error, reload, setData } = useApi('/api/giftcode');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(null);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const history = data.history || [];
  const chars = code.split('').slice(0, BOXES);

  async function redeem(e) {
    e.preventDefault();
    if (busy) return;
    setFormError('');
    setSuccess(null);
    const clean = code.trim().toUpperCase();
    if (!clean) { setFormError('Enter a gift code.'); return; }
    setBusy(true);
    try {
      const res = await api('/api/giftcode', { method: 'POST', body: { code: clean } });
      if (res.balance != null) publishBalance(res.balance);
      setData({ balance: res.balance ?? data.balance, history: res.history || history });
      setSuccess({ amount: res.amount, code: res.code || clean });
      setCode('');
      celebrate({ coins: true, count: 90 });
      toast(`Gift code redeemed — ${peso(res.amount)} added!`);
    } catch (err) {
      setFormError(err.message || 'Could not redeem that gift code.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHead
        icon="gift"
        eyebrow="Redeem a code"
        title="Gift codes"
        sub="Got a promo code from our community, an event or a support agent? Enter it here and the reward goes straight into your wallet."
        actions={<Link href="/app/activity?cat=perks" className={`${BTN} ${BTN_GHOST} ${BTN_SM}`}><Icon name="history" size={15} /> Perks history</Link>}
      />

      <div className={GIFT_GRID}>
        <div className={GIFT_HERO}>
          <div className={GIFT_ART} aria-hidden="true">
            <span className={`${GIFT_ART_IC}${success ? ' [animation:ap-gift-shake_.6s_ease-in-out_2]' : ''}`}><Icon name="gift" size={46} /></span>
            <span className={`${GIFT_ORB} top-[-8px] left-[-4px]`}>₱</span>
            <span className={`${GIFT_ORB} right-[-8px] top-[34px] w-[22px]! h-[22px]! text-[10px]!`}>₱</span>
            <span className={`${GIFT_ORB} bottom-[-6px] left-[12px] w-[24px]! h-[24px]! text-[11px]!`}>₱</span>
          </div>
          <span className={EYEBROW}><Icon name="spark" size={13} /> Wallet credit</span>
          <h2 className="text-[clamp(23px,2.6vw,28px)] font-[760] tracking-[-.03em] mt-[9px] mb-[6px]">Have a gift code?</h2>
          <p className={`${SUB} max-w-[430px] mb-[14px] max-[760px]:max-w-full max-[760px]:pr-[70px] max-[560px]:pr-0`}>Type the code exactly as you received it. Codes are not case-sensitive and each code can only be used once per account.</p>
          <form onSubmit={redeem} noValidate>
            <div className={FIELD}>
              <label htmlFor="gift-code">Gift code</label>
              <div
                className={GIFT_BOXES} aria-hidden="true"
                onClick={() => inputRef.current?.focus()}
              >
                {Array.from({ length: BOXES }).map((_, i) => {
                  const ch = chars[i] || '';
                  const on = focused && i === Math.min(code.length, BOXES - 1) && code.length < BOXES;
                  return (
                    <span key={i} className={`${GIFT_BOX}${ch ? ` ${GIFT_BOX_FILLED}` : ''}${on ? ` ${GIFT_BOX_ON}` : ''}`}>
                      <span key={ch || 'empty'}>{ch || ''}</span>
                    </span>
                  );
                })}
              </div>
              <div className={GIFT_FORM}>
                <input
                  ref={inputRef}
                  id="gift-code" className={GIFT_INPUT} placeholder="e.g. WELCOME50" autoCapitalize="characters" autoComplete="off" spellCheck="false"
                  value={code}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onChange={(e) => { setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24)); setFormError(''); setSuccess(null); }}
                />
                <button type="submit" className={`${BTN} ${BTN_PRIMARY} h-[50px]! flex-none max-[560px]:w-full!`} disabled={busy || !code.trim()}>
                  {busy ? <Spinner label="Redeeming…" small /> : <><Icon name="gift" size={16} /> Redeem</>}
                </button>
              </div>
            </div>
          </form>
          {formError ? <div className={`${BANNER} ${BANNER_BAD}`} style={{ marginTop: 12 }}><Icon name="warning" size={17} /><span>{formError}</span></div> : null}
          {success ? (
            <div className={`${BANNER} ${BANNER_OK}`} style={{ marginTop: 12 }}>
              <Icon name="spark" size={17} />
              <span><b>+{peso(success.amount)} added!</b> Code <span className={MONO}>{success.code}</span> was redeemed. New balance: {peso(data.balance || 0)}.</span>
            </div>
          ) : null}
          <p className={MINI_NOTE} style={{ marginTop: 12 }}>Codes may expire or run out of uses. If a code doesn’t work, double-check the spelling or ask in <Link href="/app/support" className={LINK}>Support</Link>.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className={`${CARD} ${PAD_LG}`}>
            <div className={CARD_H}><h3><Icon name="wallet" size={17} /> Wallet</h3><small>Current balance</small></div>
            <div className={GIFT_WALLET_ROW}>
              <AnimatedNumber as="b" value={Number(data.balance || 0)} format={(n) => peso(n)} duration={760} />
              {success ? <span className={GIFT_CODE_CHIP}><Icon name="check" size={12} /> {success.code}</span> : <span className={GIFT_PRIZE_TAG}><Icon name="spark" size={11} /> Instant credit</span>}
            </div>
            <p className={MINI_NOTE} style={{ marginTop: 6 }}>Gift code rewards are added instantly and can be used to hire robots or withdraw.</p>
          </div>
          <div className={`${CARD} ${PAD} ${TINT}`}>
            <div className={CARD_H}><h3><Icon name="info" size={17} /> Where to find codes</h3></div>
            <div className={LIST}>
              <div className={ROW}><span className={`${ROW_IC} ${ROW_IC_PINK}`}><Icon name="megaphone" size={17} /></span><span className={ROW_TX}><b>Announcements</b><small>Watch the banner on your Home page for new codes</small></span></div>
              <div className={ROW}><span className={`${ROW_IC} ${ROW_IC_VIOLET}`}><Icon name="team" size={17} /></span><span className={ROW_TX}><b>Community &amp; events</b><small>Codes are shared during promos and milestones</small></span></div>
              <div className={ROW}><span className={`${ROW_IC} ${ROW_IC_SKY}`}><Icon name="support" size={17} /></span><span className={ROW_TX}><b>Support</b><small>Ask our team if a code isn’t working</small></span></div>
            </div>
          </div>
        </div>
      </div>

      <div className={SECTION_HEAD}>
        <h2><Icon name="history" size={18} /> Redeemed codes</h2>
        <small style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>{history.length ? `${history.length} redeemed` : ''}</small>
      </div>
      <div className={`${CARD} ${PAD}`}>
        {history.length ? (
          <div className={LIST}>
            {history.map((h) => (
              <div key={h.id} className={ROW}>
                <span className={`${ROW_IC} ${ROW_IC_MINT}`}><Icon name="gift" size={17} /></span>
                <span className={ROW_TX}><b className={MONO}>{h.code}</b><small>{h.note || 'Gift code reward'} · {fmtDateTime(h.created_at)}</small></span>
                <span className={ROW_AMT}><b className={AMT_POS}>+{peso(h.amount)}</b></span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon="gift" title="No gift codes redeemed yet" text="When you redeem a code, it will be listed here with the amount you received." />
        )}
      </div>
    </div>
  );
}

export default function GiftCodePage() {
  const isMobile = useIsMobile();
  return isMobile ? <GiftCodeMobile /> : <GiftCodeDesktop />;
}
