'use client';

import useIsMobile from '../../../components/useIsMobile.js';
import CapsulesMobile from '../../../components/mobile/CapsulesMobile.js';
import EmotradexLoader from '../../../components/EmotradexLoader.js';

const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]!`;
const BTN_SM = `h-[34px]! px-[13px]! text-[12.5px]! gap-[5px]!`;
const BTN_XL = `h-[50px]! px-[24px]! text-[15px]!`;
const BTN_PRIMARY = `${BTN_BASE} text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]!`;
const BTN_PRIMARY_XL = `${BTN_PRIMARY} ${BTN_XL}`;
const BTN_PRIMARY_GOLD_PULSE = `${BTN_PRIMARY} bg-[var(--ap-grad-gold)]! text-[#3B2500]! [animation:ap-gold-pulse_2.8s_ease-in-out_infinite]`;
const BTN_GHOST = `${BTN_BASE} bg-transparent!`;
const BTN_GHOST_SM = `${BTN_GHOST} ${BTN_SM}`;

const CARD = `relative bg-[var(--ap-card-bg)] border border-line rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease]`;
const CARD_LG = `${CARD} p-[24px] max-[560px]:p-[16px]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;

const BANNER = `flex items-start gap-[10px] p-[12px_14px] rounded-[15px] text-[12.5px] font-[550] leading-[1.5] border [animation:ap-fade-in_.25s_ease_both] [&_svg]:flex-none [&_svg]:mt-px`;
const BANNER_INFO = `${BANNER} bg-[var(--ap-sky-soft)] text-[color:color-mix(in_srgb,var(--ap-sky)_82%,var(--ap-ink))] border-[color-mix(in_srgb,var(--ap-sky)_20%,transparent)]`;
const BANNER_BAD = `${BANNER} bg-[var(--ap-red-soft)] text-[color:var(--ap-red)] border-[color-mix(in_srgb,var(--ap-red)_22%,transparent)]`;
const BANNER_OK = `${BANNER} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)] border-[color-mix(in_srgb,var(--ap-green)_22%,transparent)] [animation:ap-pop-in_.35s_cubic-bezier(.16,1.2,.3,1)_both]`;

const CHIP = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_OK = `${CHIP} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const EYEBROW = `inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full dark:text-[#E9CCBE]`;
const DOT_LIVE = `w-2 h-2 rounded-full bg-[var(--ap-green)] shadow-[0_0_0_4px_var(--ap-green-soft)] flex-none`;
const SUB = `text-[13.5px] leading-[1.55] text-muted max-w-[640px]`;

const CAP_GRID = `grid grid-cols-[minmax(0,1.05fr)_minmax(280px,.95fr)] gap-4 items-start max-[960px]:grid-cols-1`;
const CAP_STAGE = `${CARD_LG} flex flex-col items-center gap-[14px] overflow-hidden relative bg-[radial-gradient(70%_80%_at_50%_30%,rgba(225,154,129,.22),transparent_66%),radial-gradient(50%_50%_at_50%_92%,rgba(255,194,58,.18),transparent_70%),var(--ap-card-bg)] max-[560px]:px-[14px] max-[560px]:py-[18px]`;
const CAP_LIGHTS = `absolute left-[6px] right-[6px] top-[26px] flex justify-between z-[3] pointer-events-none`;
const CAP_LIGHT = `w-[7px] h-[7px] rounded-full bg-[#F6D8A8] shadow-[0_0_10px_2px_rgba(255,224,138,.7)] [animation:ap-blink_1.1s_ease-in-out_infinite] [&:nth-child(2n)]:bg-[#E6AB96] [&:nth-child(2n)]:shadow-[0_0_10px_2px_rgba(230,171,150,.7)] [&:nth-child(2n)]:[animation-delay:.35s] [&:nth-child(3n)]:bg-[#E6C4B3] [&:nth-child(3n)]:shadow-[0_0_10px_2px_rgba(230,196,179,.65)] [&:nth-child(3n)]:[animation-delay:.6s]`;
const CAP_MACHINE = `relative w-[230px] h-[240px] flex flex-col items-center flex-none`;
const CAP_MACHINE_SPIN = `[animation:ap-shake_.3s_ease-in-out_infinite]`;
const CAP_MACHINE_USED = `saturate-[.65] opacity-[.88]`;
const CAP_GLOW = `absolute w-[190px] h-[190px] left-1/2 top-5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,194,58,.36),rgba(212,155,126,.22)_45%,transparent_70%)] blur-[8px] pointer-events-none`;
const CAP_TOP = `relative z-[2] w-[116px] h-6 rounded-[14px_14px_8px_8px] bg-[linear-gradient(180deg,#704535,#462E20)] border border-[rgba(255,255,255,.16)] flex justify-center`;
const CAP_KNOB = `absolute -top-[10px] w-[18px] h-[18px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#F2CE8E,#E6A23C)] border-2 border-[rgba(255,255,255,.55)] shadow-[0_4px_8px_rgba(0,0,0,.3)]`;
const CAP_KNOB_SPIN = `[animation:ap-spin-knob_1.4s_linear_infinite]`;
const CAP_DOME = `relative z-[1] w-[198px] h-[166px] mt-1 rounded-[100px_100px_34px_34px] overflow-hidden border-2 border-[rgba(255,255,255,.55)] bg-[radial-gradient(80%_80%_at_30%_20%,rgba(255,255,255,.5),rgba(239,200,185,.18)_45%,rgba(212,155,126,.16)_75%,rgba(38,25,17,.22))] shadow-[inset_0_0_30px_rgba(255,255,255,.35),0_18px_34px_-20px_rgba(160,76,45,.7)]`;
const CAP_DOME_SPIN = `[animation:ap-cap-wobble_.5s_ease-in-out_infinite]`;
const CAP_SHINE = `absolute left-[26px] top-5 w-[34px] h-[86px] rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,.7),transparent)] rotate-[20deg] blur-[1px] pointer-events-none`;
const CAP_BALL = `absolute w-7 h-7 rounded-full border-2 border-[rgba(255,255,255,.55)] shadow-[inset_-4px_-5px_8px_rgba(0,0,0,.14)]`;
const CAP_BALL_SPIN = `[animation:ap-cap-bounce_.5s_ease-in-out_infinite_alternate]`;
const CAP_BALL_BOB = `[animation:ap-ball-bob_3s_ease-in-out_infinite]`;
const CAP_BALLS = [
  { pos: `left-[34px] bottom-[22px] bg-[linear-gradient(145deg,#F6D8A8,#E6A23C)]`, delay: '' },
  { pos: `left-[76px] bottom-[46px] w-6 h-6 bg-[linear-gradient(145deg,#ECBEAD,#D16239)]`, delay: ' [animation-delay:-.2s]' },
  { pos: `right-[42px] bottom-5 w-8 h-8 bg-[linear-gradient(145deg,#E9CBBC,#C67B55)]`, delay: ' [animation-delay:-.35s]' },
  { pos: `right-[70px] bottom-[74px] w-[22px] h-[22px] bg-[linear-gradient(145deg,#EADBCD,#CF8F6F)]`, delay: ' [animation-delay:-.1s]' },
  { pos: `left-[102px] bottom-24 w-[18px] h-[18px] bg-[linear-gradient(145deg,#B8F7C9,#3AA76D)]`, delay: ' [animation-delay:-.28s]' },
];
const CAP_BALL_BOB_DELAYS = ['', ' [animation-delay:.4s]', ' [animation-delay:.8s]', ' [animation-delay:1.2s]', ' [animation-delay:1.6s]'];
const CAP_BASE = `relative z-[2] w-[188px] h-[54px] -mt-2 rounded-[14px_14px_22px_22px] grid place-items-center text-[#F2CE8E] bg-[linear-gradient(160deg,#5F3E2B,#2C1D14)] border border-[rgba(255,255,255,.14)] shadow-[0_16px_28px_-18px_rgba(0,0,0,.7),inset_0_1px_0_rgba(255,255,255,.14)]`;
const CAP_BUBBLE = `absolute left-[104px] top-9 z-[5] px-[11px] py-[7px] rounded-[14px_14px_14px_4px] bg-white text-[#553A2B] text-[11.5px] font-[750] shadow-[0_12px_24px_-12px_rgba(41,27,19,.45)] [animation:ap-say-pop_.35s_cubic-bezier(.16,1.3,.3,1)_both] whitespace-nowrap dark:bg-[#422B1D] dark:text-[#FAF6F2]`;
const CAP_HELPER = `absolute right-[14px] bottom-[6px] z-[4] w-[62px] pointer-events-none [filter:drop-shadow(0_8px_8px_rgba(59,39,27,.24))] [animation:ap-float-soft_3.6s_ease-in-out_infinite]`;
const CAP_TITLE = `text-[20px] font-[760] tracking-[-.025em]`;
const CAP_PRIZES = `grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2 mb-1`;
const CAP_PRIZE = `px-2 py-[10px] rounded-[14px] border border-line bg-[color-mix(in_srgb,var(--ap-ink)_3%,var(--surface,#fff))] text-center min-w-0 [transition:transform_.18s_ease,box-shadow_.18s_ease,border-color_.18s_ease] hover:-translate-y-0.5 hover:shadow-sm [&_b]:block [&_b]:text-[14px] [&_b]:font-[750] [&_b]:tabular-nums [&_small]:block [&_small]:text-[10px] [&_small]:text-muted [&_small]:mt-[2px]`;
const CAP_PRIZE_JACKPOT = `relative overflow-hidden bg-[linear-gradient(140deg,#FFF7DC,#F2CE8E)]! border-[rgba(255,194,58,.6)]! shadow-[0_10px_22px_-14px_rgba(233,165,22,.7)] dark:bg-[linear-gradient(140deg,rgba(255,194,58,.2),rgba(255,159,67,.1))]! after:content-['★_TOP_PRIZE'] after:absolute after:top-[5px] after:-right-6 after:w-[86px] after:[transform:rotate(36deg)] after:bg-[linear-gradient(90deg,#E6A23C,#C9820A)] after:text-white after:text-[7px] after:font-extrabold after:tracking-[.08em] after:text-center after:py-[2px] after:px-0 after:shadow-[0_4px_10px_-4px_rgba(180,100,0,.6)] [&_b]:text-[17px] [&_b]:text-[#7A4B00] dark:[&_b]:text-[#F6D8A8]`;
const CAP_MIN = `text-[10.5px] font-[650] text-muted`;
const CAP_MINI = `inline-flex gap-[14px] items-center justify-center flex-wrap [&_span]:inline-flex [&_span]:items-center [&_span]:gap-[5px] [&_span]:text-[10.5px] [&_span]:font-[650] [&_span]:text-muted [&_i]:w-[6px] [&_i]:h-[6px] [&_i]:rounded-full [&_i]:bg-[#3AA76D] [&_i]:shadow-[0_0_0_3px_rgba(34,197,94,.16)]`;

const LIST = `flex flex-col`;
const ROW = `group flex items-center gap-3 px-[2px] py-[13px] border-b border-[color-mix(in_srgb,var(--ap-border)_75%,transparent)] min-w-0 first:pt-[2px] last:pb-[2px] last:border-b-0`;
const ROW_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none text-base [transition:transform_.18s_ease] group-hover:[transform:translateY(-1px)_scale(1.04)]`;
const ROW_IC_PINK = `${ROW_IC} bg-[var(--ap-pink-soft)] text-[color:var(--ap-pink)]`;
const ROW_TX = `flex-1 min-w-0 flex flex-col gap-[2px] [&_b]:text-[13px] [&_b]:font-[650] [&_b]:truncate [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:truncate`;
const ROW_AMT = `text-right flex-none flex flex-col gap-[2px] [&_b]:text-[13.5px] [&_b]:font-[720] [&_b]:tabular-nums [&_small]:text-[10.5px] [&_small]:text-muted`;
const AMT_POS = `text-[color:var(--ap-green)]`;
const EMPTY = `flex flex-col items-center justify-center text-center gap-[7px] px-[10px] py-5 [&_b]:text-[15px] [&_b]:font-[700] [&_p]:text-[12.5px] [&_p]:text-muted [&_p]:max-w-[360px] [&_p]:leading-[1.55]`;
const EMPTY_ICO = `w-14 h-14 rounded-[18px] grid place-items-center text-[color:var(--ap-violet)] bg-[var(--ap-grad-soft)] mb-1`;

const CAP_WIN = `flex flex-col items-center text-center gap-2 pt-[6px] pb-1 [&>b]:text-[40px] [&>b]:font-[780] [&>b]:tracking-[-.04em] [&>b]:tabular-nums [&>b]:leading-[1.05]`;
const CAP_WIN_GLOW = `w-[86px] h-[86px] rounded-full grid place-items-center mb-1 text-[#5A3600] bg-[var(--ap-grad-gold)] shadow-[0_20px_34px_-16px_rgba(233,165,22,.8)] [animation:ap-success-ring_.55s_cubic-bezier(.16,1.3,.3,1)_both,ap-float_2.6s_ease-in-out_.6s_infinite]`;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function CapsulesPageDesktop() {
  const { useRef, useState } = require('react');
  const Link = require('next/link').default;
  const Icon = require('../../../components/icons.js').default;
  const { useApi, api, toast, publishBalance, celebrate, ErrorBox, PageHead, Modal, Spinner } = require('../../../components/ui.js');
  const { peso, fmtDate } = require('../../../lib/format.js');

  const { data, loading, error, reload, setData } = useApi('/api/capsules');
  const [spinning, setSpinning] = useState(false);
  const [win, setWin] = useState(null);
  const [busyError, setBusyError] = useState('');
  const spinTimer = useRef(null);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const spun = !!data.spun;
  const prizes = data.prizes || [];
  const history = data.history || [];
  const topPrize = prizes.reduce((m, p) => (Number(p.amount) > m ? Number(p.amount) : m), 0);
  const totalWeight = prizes.reduce((s, p) => s + Number(p.weight || 0), 0) || 1;

  async function spin() {
    if (spinning || spun) return;
    setSpinning(true);
    setBusyError('');
    try {
      const [res] = await Promise.all([api('/api/capsules', { method: 'POST' }), wait(1500)]);
      if (res.status) setData({ ...res.status, balance: res.balance ?? res.status.balance });
      if (res.balance != null) publishBalance(res.balance);
      setWin({ amount: res.amount, label: res.label });
      celebrate({ coins: true, count: 120 });
      toast(`You won ${peso(res.amount)}!`);
      try { clearTimeout(spinTimer.current); spinTimer.current = setTimeout(() => setWin(null), 6000); } catch {}
    } catch (err) {
      setBusyError(err.message || 'Could not spin the capsule right now.');
      toast(err.message || 'Could not spin the capsule right now.', 'error');
      reload({ silent: true });
    } finally {
      setSpinning(false);
    }
  }

  const machineClass = `${CAP_MACHINE}${spinning ? ` ${CAP_MACHINE_SPIN}` : ''}${spun && !spinning ? ` ${CAP_MACHINE_USED}` : ''}`;
  const ballState = spinning ? CAP_BALL_SPIN : (spun ? '' : CAP_BALL_BOB);

  return (
    <div>
      <PageHead
        icon="capsule"
        eyebrow="Daily freebie"
        title="Lucky capsule"
        sub="One free capsule every day. Spin it to win instant wallet credit — prizes range from ₱1 all the way up to the jackpot."
        actions={<Link href="/app/activity?cat=perks" className={BTN_GHOST_SM}><Icon name="history" size={15} /> Prize history</Link>}
      />

      {busyError ? <div className={`${BANNER_BAD} mb-4`}><Icon name="warning" size={17} /><span>{busyError}</span></div> : null}
      {win ? (
        <div className={`${BANNER_OK} mb-4`}>
          <Icon name="spark" size={18} />
          <span><b>You won {peso(win.amount)}!</b> The prize is already in your wallet. Come back tomorrow for another free capsule.</span>
        </div>
      ) : null}

      <div className={CAP_GRID}>
        <div className={CAP_STAGE}>
          <div className={CAP_LIGHTS} aria-hidden="true">
            {Array.from({ length: 12 }).map((_, i) => <i key={i} className={CAP_LIGHT} />)}
          </div>
          <span className={EYEBROW}><span className={DOT_LIVE} /> One free spin every day</span>
          <div className={machineClass} aria-hidden="true">
            <span className={CAP_GLOW} />
            <span className={CAP_TOP}><span className={`${CAP_KNOB}${spinning ? ` ${CAP_KNOB_SPIN}` : ''}`} /></span>
            <span className={`${CAP_DOME}${spinning ? ` ${CAP_DOME_SPIN}` : ''}`}>
              <span className={CAP_SHINE} />
              {CAP_BALLS.map((b, i) => (
                <span key={i} className={`${CAP_BALL} ${b.pos} ${ballState}${spinning ? b.delay : (CAP_BALL_BOB_DELAYS[i] || '')}`} />
              ))}
            </span>
            <span className={CAP_BASE}><Icon name="gift" size={30} /></span>
            {spun && !spinning ? <span key="out" className={CAP_BUBBLE}>Out of spins — back tomorrow!</span> : null}
          </div>
          <img className={CAP_HELPER} src="/brand/mascot/cheer.png" alt="" aria-hidden="true" />
          <div className="text-center flex flex-col items-center gap-2">
            {spun ? (
              <>
                <h3 className={CAP_TITLE}>Today's capsule is opened</h3>
                <p className={`${SUB} text-center`}>
                  You won <b>{peso(data.today_prize || 0)}</b>. Your next free capsule unlocks after midnight (Philippine time).
                </p>
                <span className={CHIP_OK}><Icon name="check" size={12} /> Come back tomorrow</span>
              </>
            ) : (
              <>
                <h3 className={CAP_TITLE}>{spinning ? 'Spinning…' : 'Your free capsule is ready!'}</h3>
                <p className={`${SUB} text-center`}>
                  Tap the button and see what's inside. Prizes up to {peso(topPrize, { decimals: 0 })} and every peso goes straight to your wallet.
                </p>
                <button type="button" className={BTN_PRIMARY_XL} onClick={spin} disabled={spinning}>
                  {spinning ? <Spinner label="Opening capsule…" small /> : <><Icon name="spark" size={17} /> Open free capsule</>}
                </button>
              </>
            )}
            <span className={MINI_NOTE}>Wallet balance: <b className="text-ink">{peso(data.balance || 0)}</b> · Today: {fmtDate(data.today)}</span>
            <span className={CAP_MINI}>
              <span><i /> 1 free spin daily</span>
              <span><i /> Instant wallet credit</span>
              <span><i /> Resets at midnight PH</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className={CARD_LG}>
            <div className={CARD_H}><h3><Icon name="gift" size={17} /> Possible prizes</h3><small>{prizes.length} capsules</small></div>
            <div className={CAP_PRIZES}>
              {prizes.map((p, i) => (
                <div key={`${p.label}-${i}`} className={`${CAP_PRIZE}${Number(p.amount) === topPrize ? ` ${CAP_PRIZE_JACKPOT}` : ''}`}>
                  <b>{p.label || peso(p.amount, { decimals: 0 })}</b>
                  <small>≈ {Math.max(1, Math.round((Number(p.weight || 0) / totalWeight) * 100))}% chance</small>
                </div>
              ))}
            </div>
            <div className={`${BANNER_INFO} mt-3`}>
              <Icon name="info" size={16} />
              <span>One capsule per account per day. Prizes are random and credited to your wallet the moment the capsule opens.</span>
            </div>
          </div>

          <div className={CARD_LG}>
            <div className={CARD_H}><h3><Icon name="history" size={17} /> Recent wins</h3><small>{history.length} spin{history.length === 1 ? '' : 's'}</small></div>
            {history.length ? (
              <div className={LIST}>
                {history.slice(0, 6).map((h) => (
                  <div key={h.id} className={ROW}>
                    <span className={ROW_IC_PINK}><Icon name="capsule" size={17} /></span>
                    <span className={ROW_TX}><b>{h.label || peso(h.prize)}</b><small>{fmtDate(h.day || h.created_at)}</small></span>
                    <span className={ROW_AMT}><b className={AMT_POS}>+{peso(h.prize)}</b></span>
                  </div>
                ))}
              </div>
            ) : (
              <div className={EMPTY}>
                <span className={EMPTY_ICO}><Icon name="capsule" size={24} /></span>
                <b>No capsules opened yet</b>
                <p>Your first free capsule is waiting — give it a spin.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={!!win} onClose={() => setWin(null)} title="Capsule opened!" sub="Congratulations — here's your prize">
        {win ? (
          <div className={CAP_WIN}>
            <div className={CAP_WIN_GLOW}><Icon name="spark" size={40} /></div>
            <span className={EYEBROW}>You won</span>
            <b>{peso(win.amount)}</b>
            <p className={`${SUB} text-center`}>{win.label ? `${win.label} ` : ''}has been credited to your wallet. Come back tomorrow for another free capsule.</p>
            <div className="flex gap-2 flex-wrap justify-center">
              <button type="button" className={BTN_PRIMARY_GOLD_PULSE} onClick={() => setWin(null)}>Awesome!</button>
              <Link href="/app/activity?cat=perks" className={BTN_GHOST} onClick={() => setWin(null)}>View activity</Link>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export default function CapsulesPage() {
  const isMobile = useIsMobile();
  if (isMobile) return <CapsulesMobile />;
  return <CapsulesPageDesktop />;
}
