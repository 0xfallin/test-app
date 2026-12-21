'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '../../../components/icons.js';
import Robot from '../../../components/Robot.js';
import { PageHead, CopyButton, toast, useApi } from '../../../components/ui.js';
import { peso } from '../../../lib/format.js';
import useIsMobile from '../../../components/useIsMobile.js';
import DownloadMobile from '../../../components/mobile/DownloadMobile.js';

const BTN_BASE = `relative overflow-hidden inline-flex items-center justify-center rounded-full font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap no-underline [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]!`;
const BTN_SM = `gap-[5px] h-[34px] px-[13px] text-[12.5px]`;
const BTN_MD = `gap-[7px] h-[42px] px-[18px] text-[13.5px]`;
const BTN_XL = `gap-[7px] h-[50px] px-[24px] text-[15px]`;
const BTN_PRIMARY_COLORS = `border border-transparent [background:var(--ap-grad)] text-[#1A110B] dark:text-[#150D09] [box-shadow:0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)] hover:[box-shadow:0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]`;
const BTN_SOFT_COLORS = `border border-transparent bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)] dark:text-[#ECD4C8]`;
const BTN_GHOST_COLORS = `border border-line bg-transparent text-ink hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)]`;
const BTN_GHOST_LIGHT_COLORS = `border border-[rgba(255,255,255,.2)] bg-[rgba(255,255,255,.08)] text-[#F9F4F0] hover:bg-[rgba(255,255,255,.14)]`;

const BTN_GHOST_SM = `${BTN_BASE} ${BTN_SM} ${BTN_GHOST_COLORS}`;
const BTN_GHOST_SM_LIGHT = `${BTN_BASE} ${BTN_SM} ${BTN_GHOST_LIGHT_COLORS}`;
const BTN_PRIMARY_XL = `${BTN_BASE} ${BTN_XL} ${BTN_PRIMARY_COLORS}`;
const BTN_PRIMARY_XL_W = `${BTN_PRIMARY_XL} max-[560px]:w-full`;
const BTN_GHOST_XL_LIGHT_W = `${BTN_BASE} ${BTN_XL} ${BTN_GHOST_LIGHT_COLORS} max-[560px]:w-full`;
const BTN_PRIMARY = `${BTN_BASE} ${BTN_MD} ${BTN_PRIMARY_COLORS}`;
const BTN_PRIMARY_NONE = `${BTN_PRIMARY} flex-none`;
const BTN_SOFT = `${BTN_BASE} ${BTN_MD} ${BTN_SOFT_COLORS}`;

const EYEBROW = `inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)] border border-[color-mix(in_srgb,var(--ap-violet)_18%,transparent)] px-[10px] py-[5px] rounded-full dark:text-[#E9CCBE]`;
const EYEBROW_HERO = `inline-flex items-center gap-[6px] text-[10.5px] font-[750] tracking-[.1em] uppercase text-[#EDC1B1] bg-[rgba(213,113,76,.14)] border border-[rgba(213,113,76,.24)] px-[10px] py-[5px] rounded-full dark:text-[#E9CCBE]`;
const MINI_NOTE = `text-[11px] leading-[1.5] text-muted`;
const CARD_PAD = `relative bg-[var(--ap-card-bg)] border border-[var(--ap-border)] rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease] p-[20px] max-[560px]:p-[16px]`;
const CARD_LG = `relative bg-[var(--ap-card-bg)] border border-[var(--ap-border)] rounded-[var(--ap-r)] shadow-sm [transition:box-shadow_.22s_ease] p-[24px] max-[560px]:p-[16px]`;
const CARD_H = `flex items-center justify-between gap-[10px] mb-[14px] [&_h3]:text-[15.5px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[7px] [&_h3_svg]:text-[color:var(--ap-violet)] [&_small]:text-[11.5px] [&_small]:text-muted [&_small]:font-[550]`;
const CHIP_BASE = `inline-flex items-center gap-[5px] h-[24px] px-[9px] rounded-full text-[11px] font-[700] tracking-[.01em] whitespace-nowrap border border-transparent`;
const CHIP_OK = `${CHIP_BASE} bg-[var(--ap-green-soft)] text-[color:var(--ap-green)]`;
const STAT_IC = `w-[38px] h-[38px] rounded-[12px] grid place-items-center flex-none bg-[var(--ap-violet-soft)] text-[color:var(--ap-violet)]`;
const SECTION_HEAD = `flex items-center justify-between gap-[12px] mt-[22px] mb-[12px] flex-wrap [&_h2]:text-[17px] [&_h2]:font-[720] [&_h2]:tracking-[-.02em] [&_h2]:flex [&_h2]:items-center [&_h2]:gap-[8px] [&_h3]:text-[17px] [&_h3]:font-[720] [&_h3]:tracking-[-.02em] [&_h3]:flex [&_h3]:items-center [&_h3]:gap-[8px]`;

const FEATURES = [
  { icon: 'bot', title: 'Your fleet in your pocket', text: 'Hire robots, watch each 200-day run progress and see the next payout countdown.' },
  { icon: 'trend', title: 'Daily output alerts', text: 'Get notified as each robot\'s daily output lands in your wallet.' },
  { icon: 'withdraw', title: 'Fast withdrawals', text: 'Cash out to GCash, Maya, GoTyme or your bank account in a few taps.' },
  { icon: 'checkin', title: 'Daily perks', text: 'Check in, spin the lucky capsule and redeem gift codes right from the app.' },
];

const APK_SHA = 'b7fbdacf568b689c2eb49a81207c0856fcab9f9fd3341bab1ab0c47c12c56860';

const FAQS = [
  { q: 'Is the Android APK safe to install?', a: 'Yes. The APK is served directly from this site and is the official EmotradeX Android build (v1.0.1). Check the SHA-256 checksum above after downloading if you want to verify the file.' },
  { q: 'Do I need to install the app to use EmotradeX?', a: 'No. Everything works in your mobile browser. Installing the app or adding EmotradeX to your home screen simply gives you a faster, full-screen experience with notifications.' },
  { q: 'Will I stay signed in on the app?', a: 'Your session is tied to your 10-digit number and password. Sign in once with the same credentials you use here and your wallet, fleet, team and history appear instantly.' },
  { q: 'Which Android versions are supported?', a: 'Android 8.0 Oreo and newer. On iPhone, use Safari → Share → Add to Home Screen to install the web app.' },
  { q: 'How do app updates work?', a: 'When a new version is released, the download link above always points to the latest APK. Install it over the old version — your account and data stay on the server.' },
];

export default function DownloadPage() {
  const isMobile = useIsMobile();
  return isMobile ? <DownloadMobile /> : <DownloadPageDesktop />;
}

// Desktop implementation
function DownloadPageDesktop() {
    const home = useApi('/api/home');
    const [origin, setOrigin] = useState('');
    const [installEvt, setInstallEvt] = useState(null);
    const [installed, setInstalled] = useState(false);
    const [platform, setPlatform] = useState('android');

    useEffect(() => {
      setOrigin(window.location.origin);
      const onPrompt = (e) => { e.preventDefault(); setInstallEvt(e); };
      const onInstalled = () => { setInstalled(true); setInstallEvt(null); };
      window.addEventListener('beforeinstallprompt', onPrompt);
      window.addEventListener('appinstalled', onInstalled);
      const standalone = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true;
      if (standalone) setInstalled(true);
      return () => {
        window.removeEventListener('beforeinstallprompt', onPrompt);
        window.removeEventListener('appinstalled', onInstalled);
      };
    }, []);

    const user = home.data?.user;
    const balance = home.data?.stats?.balance || 0;
    const daily = home.data?.stats?.daily_output || 0;

    async function installPwa() {
      if (!installEvt) { toast('Use your browser menu → "Add to Home Screen" to install.', 'ok'); return; }
      installEvt.prompt();
      try {
        const choice = await installEvt.userChoice;
        if (choice?.outcome === 'accepted') setInstalled(true);
      } catch {}
      setInstallEvt(null);
    }

    const apkUrl = `${origin}/api/app/apk`;

    return (
      <div>
        <PageHead
          icon="download"
          eyebrow="EmotradeX on the go"
          title="Get the app"
          sub="Take your robots with you. Download the Android app or install the EmotradeX web app to your home screen — same account, same wallet, same fleet."
          actions={<Link href="/app" className={BTN_GHOST_SM}><Icon name="home" size={15} /> Back to dashboard</Link>}
        />

        <div className="relative overflow-hidden grid grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] gap-5 items-center p-[28px] rounded-[28px] bg-[radial-gradient(70%_100%_at_88%_8%,rgba(213,113,76,.32),transparent_58%),radial-gradient(60%_90%_at_78%_100%,rgba(212,155,126,.42),transparent_60%),linear-gradient(150deg,#3C271B,#221610_58%,#2A1B13)] text-[#FAF6F2] [box-shadow:0_26px_50px_-28px_rgba(44,29,20,.8)] before:content-[''] before:absolute before:inset-0 before:bg-[radial-gradient(rgba(255,255,255,.12)_1px,transparent_1px)] before:[background-size:16px_16px] before:opacity-[.35] before:pointer-events-none max-[960px]:grid-cols-1 max-[960px]:p-[22px] max-[640px]:p-[20px_16px] max-[560px]:rounded-[24px]">
          <div className="relative z-[1] flex flex-col items-start gap-[10px] min-w-0">
            <span className={EYEBROW_HERO}><Icon name="android" size={13} /> Android APK · v1.0.1</span>
            <h2 className="text-white text-[clamp(28px,3.5vw,42px)] leading-[1.04] font-[780] tracking-[-.045em] [&_em]:not-italic [&_em]:bg-[linear-gradient(120deg,#E7AC97,#E9CBBC)] [&_em]:bg-clip-text [&_em]:text-transparent [&_em]:[-webkit-text-fill-color:transparent]">Your fleet,<br /><em>always with you.</em></h2>
            <p className="text-[13.5px] leading-[1.55] text-[rgba(245,237,230,.78)] max-w-[480px]">Check your daily output, hire robots, top up and withdraw — all from the EmotradeX mobile app. Sign in with the same 10-digit number and password you use here.</p>
            <div className="flex items-center gap-2 flex-wrap mt-[2px]">
              <a href="/api/app/apk" className={BTN_PRIMARY_XL_W} download><Icon name="android" size={19} /> Download for Android</a>
              {installEvt && !installed ? (
                <button type="button" className={BTN_GHOST_XL_LIGHT_W} onClick={installPwa}><Icon name="download" size={18} /> Install web app</button>
              ) : null}
            </div>
            <div className="flex items-center gap-[8px_12px] flex-wrap text-[11.5px] text-[rgba(245,237,230,.72)] mt-[2px] [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[5px]">
              <span><Icon name="shield" size={14} /> v1.0.1 · Android 8.0+</span>
              <span><Icon name="globe" size={14} /> Works on iOS via web app</span>
              {apkUrl ? <CopyButton text={apkUrl} label="Copy download link" className={BTN_GHOST_SM_LIGHT} /> : null}
            </div>
            <div className="grid grid-cols-4 gap-[10px] mt-[14px] w-full max-[900px]:grid-cols-2">
              <div className="p-[9px_10px] rounded-[14px] bg-[rgba(255,255,255,.08)] border border-[rgba(255,255,255,.12)] backdrop-blur-[6px] [&_b]:block [&_b]:text-[14px] [&_b]:font-[780] [&_b]:text-white [&_b]:tracking-[-.02em] [&_small]:block [&_small]:text-[9px] [&_small]:font-[650] [&_small]:tracking-[.04em] [&_small]:uppercase [&_small]:text-[#E8BAA9] [&_small]:mt-px [&_small]:whitespace-nowrap"><b>18 MB</b><small>APK size</small></div>
              <div className="p-[9px_10px] rounded-[14px] bg-[rgba(255,255,255,.08)] border border-[rgba(255,255,255,.12)] backdrop-blur-[6px] [&_b]:block [&_b]:text-[14px] [&_b]:font-[780] [&_b]:text-white [&_b]:tracking-[-.02em] [&_small]:block [&_small]:text-[9px] [&_small]:font-[650] [&_small]:tracking-[.04em] [&_small]:uppercase [&_small]:text-[#E8BAA9] [&_small]:mt-px [&_small]:whitespace-nowrap"><b>v1.0.1</b><small>Latest build</small></div>
              <div className="p-[9px_10px] rounded-[14px] bg-[rgba(255,255,255,.08)] border border-[rgba(255,255,255,.12)] backdrop-blur-[6px] [&_b]:block [&_b]:text-[14px] [&_b]:font-[780] [&_b]:text-white [&_b]:tracking-[-.02em] [&_small]:block [&_small]:text-[9px] [&_small]:font-[650] [&_small]:tracking-[.04em] [&_small]:uppercase [&_small]:text-[#E8BAA9] [&_small]:mt-px [&_small]:whitespace-nowrap"><b>24/7</b><small>Payout access</small></div>
              <div className="p-[9px_10px] rounded-[14px] bg-[rgba(255,255,255,.08)] border border-[rgba(255,255,255,.12)] backdrop-blur-[6px] [&_b]:block [&_b]:text-[14px] [&_b]:font-[780] [&_b]:text-white [&_b]:tracking-[-.02em] [&_small]:block [&_small]:text-[9px] [&_small]:font-[650] [&_small]:tracking-[.04em] [&_small]:uppercase [&_small]:text-[#E8BAA9] [&_small]:mt-px [&_small]:whitespace-nowrap"><b>200 d</b><small>Robot term</small></div>
            </div>
            <p className="text-[11px] leading-[1.5] text-[rgba(243,232,222,.62)] max-w-[480px]">Android may ask you to allow installs from your browser the first time. The APK is provided as a download from this site.</p>
          </div>

          <div className="relative z-[1] grid place-items-center px-0 py-[6px] overflow-visible max-[960px]:pt-[4px] before:content-[''] before:absolute before:w-[270px] before:h-[270px] before:rounded-full before:bg-[radial-gradient(circle,rgba(213,113,76,.34),rgba(212,155,126,.2)_45%,transparent_70%)] before:blur-[8px]" aria-hidden="true">
            <Robot kind="sprout" size={92} glow="#9AFBFF" className="absolute right-[4px] top-[12px] z-[3] w-[92px]! h-[100px]! drop-shadow-[0_14px_14px_rgba(19,13,9,.45)] [animation:ap-float_3.8s_ease-in-out_infinite] max-[640px]:w-[68px]! max-[640px]:h-[74px]! max-[640px]:right-[-6px] max-[640px]:top-0" style={{ width: 92, height: 100 }} />
            <div className="relative w-[232px] h-[442px] p-[9px] rounded-[42px] bg-[linear-gradient(160deg,#603E2B,#20150F_70%)] [box-shadow:0_36px_60px_-30px_rgba(0,0,0,.85),inset_0_0_0_1.5px_rgba(255,255,255,.16)] [transform:rotate(-2deg)] flex-none max-[960px]:[transform:none] max-[640px]:w-[204px] max-[640px]:h-[390px] max-[560px]:rounded-[38px]">
              <div className="absolute z-[3] top-[17px] left-1/2 -translate-x-1/2 w-[70px] h-[16px] rounded-full bg-[#18100B]" />
              <div className="w-full h-full rounded-[34px] overflow-hidden flex flex-col gap-2 pt-[30px] px-[12px] pb-[12px] bg-[linear-gradient(170deg,#FAF6F2,#F9F4F0)] text-[#312016] max-[560px]:rounded-[30px] max-[560px]:p-[28px_10px_10px] max-[560px]:gap-[7px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-[5px] text-[11.5px] font-[800] tracking-[-.01em] text-[#312016] [&_svg]:text-[#CF8F6F]"><Icon name="spark" size={14} /> EmotradeX</span>
                  <span className="w-[28px] h-[28px] rounded-full overflow-hidden bg-white border border-[#F3E8DF] grid place-items-center [&_img]:w-full [&_img]:h-full [&_img]:object-contain"><img src={`/robots/${user?.avatar_key || 'nova'}.svg`} alt="" /></span>
                </div>
                <div className="p-[12px_13px] rounded-[18px] bg-[radial-gradient(100%_120%_at_100%_0%,rgba(212,155,126,.6),transparent_58%),linear-gradient(150deg,#432C1E,#291B13)] text-[#FAF6F2] [box-shadow:0_12px_22px_-14px_rgba(50,32,22,.7)] [&_small]:block [&_small]:text-[9.5px] [&_small]:font-[650] [&_small]:uppercase [&_small]:tracking-[.06em] [&_small]:text-[rgba(245,237,230,.66)] [&_b]:block [&_b]:text-[24px] [&_b]:font-[780] [&_b]:tracking-[-.035em] [&_b]:mt-[3px] [&_b]:mb-[4px] [&_b]:tabular-nums [&_span]:inline-flex [&_span]:items-center [&_span]:gap-[4px] [&_span]:text-[10px] [&_span]:font-[600] [&_span]:text-[#9AF4C8] max-[560px]:[&_b]:text-[21px]">
                  <small>Wallet balance</small>
                  <b>{peso(balance)}</b>
                  <span><Icon name="trend" size={12} /> {daily > 0 ? `${peso(daily)} daily output` : 'Fleet earning daily'}</span>
                </div>
                <div className="flex-1 min-h-[112px] grid place-items-center overflow-hidden [&_.rb-wrap]:max-w-full [&_svg]:w-[126px] [&_svg]:h-auto [&_svg]:max-h-[136px] [&_svg]:[filter:drop-shadow(0_12px_12px_rgba(110,72,50,.22))]"><Robot kind="nova" size={126} glow="#9AFBFF" style={{ width: 126, height: 136.5 }} /></div>
                <div className="grid grid-cols-2 gap-[6px] [&>div]:p-[8px_9px] [&>div]:rounded-[12px] [&>div]:bg-white [&>div]:border [&>div]:border-[#F4EBE3] [&>div]:min-w-0 [&_small]:block [&_small]:text-[8.5px] [&_small]:font-[700] [&_small]:uppercase [&_small]:tracking-[.04em] [&_small]:text-[#A16D5A] [&_small]:mb-[2px] [&_small]:whitespace-nowrap [&_small]:overflow-hidden [&_small]:text-ellipsis [&_b]:text-[13px] [&_b]:font-[760] [&_b]:text-[#312016] [&_b]:tabular-nums [&_b]:whitespace-nowrap">
                  <div><small>Active robots</small><b>{home.data?.stats?.active_count ?? 2}</b></div>
                  <div><small>Total earned</small><b>{peso(home.data?.stats?.total_earned || 0, { decimals: 0 })}</b></div>
                </div>
                <div className="mt-[2px] grid grid-cols-5 items-center pt-1 border-t border-[#F4EBE3] [&>span]:grid [&>span]:place-items-center [&>span]:h-[30px] [&>span]:text-[#B78E80] [&>span.on]:text-[#CF8F6F] [&>span.mid]:w-[40px] [&>span.mid]:h-[40px] [&>span.mid]:mt-[-16px] [&>span.mid]:mx-auto [&>span.mid]:mb-0 [&>span.mid]:rounded-[13px] [&>span.mid]:text-white [&>span.mid]:bg-[linear-gradient(135deg,#D16239,#CF8F6F)] [&>span.mid]:[box-shadow:0_10px_18px_-8px_rgba(219,133,101,.8),0_0_0_3px_#FAF6F2]">
                  <span className="on"><Icon name="home" size={15} /></span>
                  <span><Icon name="bot" size={15} /></span>
                  <span className="mid"><Icon name="fleet" size={16} /></span>
                  <span><Icon name="topup" size={15} /></span>
                  <span><Icon name="user" size={15} /></span>
                </div>
              </div>
            </div>
            <span className="absolute left-0 bottom-[22px] z-[4] inline-flex items-center gap-[6px] p-[7px_10px] rounded-[14px] bg-[rgba(255,255,255,.94)] text-[#422B1D] text-[10.5px] font-[720] [box-shadow:0_14px_28px_-14px_rgba(0,0,0,.55)] [animation:ap-float-soft_3s_ease-in-out_infinite] max-[640px]:left-[-6px] max-[640px]:bottom-[12px] max-[640px]:text-[9.5px] [&_i]:w-[7px] [&_i]:h-[7px] [&_i]:rounded-full [&_i]:bg-[#3AA76D] [&_i]:[box-shadow:0_0_0_3px_rgba(34,197,94,.2)]"><i /> Live daily payouts</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-[16px] max-[1080px]:grid-cols-2 max-[560px]:gap-[10px]" style={{ marginTop: 18 }}>
          {FEATURES.map((f) => (
            <div key={f.title} className={`${CARD_PAD} flex flex-col gap-[5px] [&_b]:text-[13px] [&_b]:font-[700] [&_b]:leading-[1.3]`}>
              <span className={`${STAT_IC} mb-[3px]`}><Icon name={f.icon} size={19} /></span>
              <b>{f.title}</b>
              <p className={MINI_NOTE}>{f.text}</p>
            </div>
          ))}
        </div>

        <div className={CARD_LG} style={{ marginTop: 18 }}>
          <div className={CARD_H} style={{ marginBottom: 12 }}>
            <h3><Icon name="apps" size={18} /> Choose your platform</h3>
            <span className={CHIP_OK}>v1.0.1</span>
          </div>
          <div className="inline-flex gap-1 p-1 rounded-full bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] mb-[14px] [&_button]:inline-flex [&_button]:items-center [&_button]:gap-[6px] [&_button]:border-0 [&_button]:bg-transparent [&_button]:rounded-full [&_button]:h-[36px] [&_button]:px-[16px] [&_button]:text-[12.5px] [&_button]:font-[700] [&_button]:text-muted [&_button]:cursor-pointer [&_button]:[transition:background_.2s_ease,color_.2s_ease,box-shadow_.2s_ease,transform_.16s_ease] [&_button.on]:bg-surface [&_button.on]:text-ink [&_button.on]:[box-shadow:0_4px_12px_-6px_rgba(46,30,20,.35)]" role="tablist" aria-label="Choose platform">
            <button type="button" role="tab" aria-selected={platform === 'android'} className={platform === 'android' ? 'on' : ''} onClick={() => setPlatform('android')}>
              <Icon name="android" size={16} /> Android app
            </button>
            <button type="button" role="tab" aria-selected={platform === 'ios'} className={platform === 'ios' ? 'on' : ''} onClick={() => setPlatform('ios')}>
              <Icon name="apple" size={16} /> iPhone &amp; web app
            </button>
          </div>

          {platform === 'android' ? (
            <div key="android" className="[animation:ap-pop-in_.3s_cubic-bezier(.16,1,.3,1)_both]">
              <div className="relative flex flex-col gap-0">
                <div className="relative flex gap-[12px] pb-[16px] last:pb-0 before:content-[''] before:absolute before:left-[14px] before:top-[30px] before:bottom-0 before:w-[2px] before:bg-[repeating-linear-gradient(to_bottom,color-mix(in_srgb,var(--ap-violet)_35%,transparent)_0_4px,transparent_4px_8px)] last:before:hidden [&_b]:block [&_b]:text-[13px] [&_b]:font-[720] [&_b]:mb-[2px] [&_p]:text-[11.5px] [&_p]:text-muted [&_p]:leading-[1.5]">
                  <span className="w-[30px] h-[30px] rounded-full flex-none grid place-items-center text-[12px] font-[800] text-white [background:var(--ap-grad)] [box-shadow:0_6px_14px_-8px_rgba(219,133,101,.8)] z-[1]">1</span>
                  <div><b>Tap "Download for Android"</b><p>Save the EmotradeX installer ({apkUrl ? 'EmotradeX-1.0.1.apk' : 'APK'}) to your phone. You can also copy the download link above and open it on your phone.</p></div>
                </div>
                <div className="relative flex gap-[12px] pb-[16px] last:pb-0 before:content-[''] before:absolute before:left-[14px] before:top-[30px] before:bottom-0 before:w-[2px] before:bg-[repeating-linear-gradient(to_bottom,color-mix(in_srgb,var(--ap-violet)_35%,transparent)_0_4px,transparent_4px_8px)] last:before:hidden [&_b]:block [&_b]:text-[13px] [&_b]:font-[720] [&_b]:mb-[2px] [&_p]:text-[11.5px] [&_p]:text-muted [&_p]:leading-[1.5]">
                  <span className="w-[30px] h-[30px] rounded-full flex-none grid place-items-center text-[12px] font-[800] text-white [background:var(--ap-grad)] [box-shadow:0_6px_14px_-8px_rgba(219,133,101,.8)] z-[1]">2</span>
                  <div><b>Open the downloaded file</b><p>If asked, allow your browser to install unknown apps for this one install. The SHA-256 checksum above lets you verify the file.</p></div>
                </div>
                <div className="relative flex gap-[12px] pb-[16px] last:pb-0 before:content-[''] before:absolute before:left-[14px] before:top-[30px] before:bottom-0 before:w-[2px] before:bg-[repeating-linear-gradient(to_bottom,color-mix(in_srgb,var(--ap-violet)_35%,transparent)_0_4px,transparent_4px_8px)] last:before:hidden [&_b]:block [&_b]:text-[13px] [&_b]:font-[720] [&_b]:mb-[2px] [&_p]:text-[11.5px] [&_p]:text-muted [&_p]:leading-[1.5]">
                  <span className="w-[30px] h-[30px] rounded-full flex-none grid place-items-center text-[12px] font-[800] text-white [background:var(--ap-grad)] [box-shadow:0_6px_14px_-8px_rgba(219,133,101,.8)] z-[1]">3</span>
                  <div><b>Sign in and meet your robots</b><p>Use the same number and password as this site — your wallet, fleet and team appear instantly.</p></div>
                </div>
              </div>
              <a href="/api/app/apk" className={BTN_PRIMARY} download style={{ marginTop: 14 }}><Icon name="android" size={17} /> Download EmotradeX APK</a>
            </div>
          ) : (
            <div key="ios" className="[animation:ap-pop-in_.3s_cubic-bezier(.16,1,.3,1)_both]">
              <p className={`${MINI_NOTE} block`} style={{ marginBottom: 12 }}>EmotradeX works great in any mobile browser. Add it to your home screen for a full-screen app feel — no install needed:</p>
              <div className="relative flex flex-col gap-0">
                <div className="relative flex gap-[12px] pb-[16px] last:pb-0 before:content-[''] before:absolute before:left-[14px] before:top-[30px] before:bottom-0 before:w-[2px] before:bg-[repeating-linear-gradient(to_bottom,color-mix(in_srgb,var(--ap-violet)_35%,transparent)_0_4px,transparent_4px_8px)] last:before:hidden [&_b]:block [&_b]:text-[13px] [&_b]:font-[720] [&_b]:mb-[2px] [&_p]:text-[11.5px] [&_p]:text-muted [&_p]:leading-[1.5]">
                  <span className="w-[30px] h-[30px] rounded-full flex-none grid place-items-center text-[12px] font-[800] text-white [background:var(--ap-grad)] [box-shadow:0_6px_14px_-8px_rgba(219,133,101,.8)] z-[1]">1</span>
                  <div><b>Open this site in Safari or Chrome</b><p>Sign in so your session is ready.</p></div>
                </div>
                <div className="relative flex gap-[12px] pb-[16px] last:pb-0 before:content-[''] before:absolute before:left-[14px] before:top-[30px] before:bottom-0 before:w-[2px] before:bg-[repeating-linear-gradient(to_bottom,color-mix(in_srgb,var(--ap-violet)_35%,transparent)_0_4px,transparent_4px_8px)] last:before:hidden [&_b]:block [&_b]:text-[13px] [&_b]:font-[720] [&_b]:mb-[2px] [&_p]:text-[11.5px] [&_p]:text-muted [&_p]:leading-[1.5]">
                  <span className="w-[30px] h-[30px] rounded-full flex-none grid place-items-center text-[12px] font-[800] text-white [background:var(--ap-grad)] [box-shadow:0_6px_14px_-8px_rgba(219,133,101,.8)] z-[1]">2</span>
                  <div><b>Tap Share → Add to Home Screen</b><p>On Android Chrome, tap the menu → "Install app" or "Add to Home screen".</p></div>
                </div>
                <div className="relative flex gap-[12px] pb-[16px] last:pb-0 before:content-[''] before:absolute before:left-[14px] before:top-[30px] before:bottom-0 before:w-[2px] before:bg-[repeating-linear-gradient(to_bottom,color-mix(in_srgb,var(--ap-violet)_35%,transparent)_0_4px,transparent_4px_8px)] last:before:hidden [&_b]:block [&_b]:text-[13px] [&_b]:font-[720] [&_b]:mb-[2px] [&_p]:text-[11.5px] [&_p]:text-muted [&_p]:leading-[1.5]">
                  <span className="w-[30px] h-[30px] rounded-full flex-none grid place-items-center text-[12px] font-[800] text-white [background:var(--ap-grad)] [box-shadow:0_6px_14px_-8px_rgba(219,133,101,.8)] z-[1]">3</span>
                  <div><b>Launch from your home screen</b><p>It opens full-screen with your EmotradeX icon and keeps you signed in.</p></div>
                </div>
              </div>
              <button type="button" className={BTN_SOFT} style={{ marginTop: 14 }} onClick={installPwa}>
                <Icon name="download" size={16} /> {installed ? 'Web app installed' : installEvt ? 'Install web app now' : 'Add to home screen'}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-[12px] flex-wrap p-[14px_18px] rounded-[22px] mt-[16px] bg-[linear-gradient(120deg,#4F3424,#B85C3B_55%,#CF8F6F)] text-white [box-shadow:0_20px_38px_-22px_rgba(150,69,40,.7)] [&_b]:block [&_b]:text-[14px] [&_b]:font-[750] [&_small]:block [&_small]:text-[11px] [&_small]:text-[rgba(248,242,237,.75)] [&_small]:mt-[2px]">
          <div>
            <b>Ready to take your robots with you?</b>
            <small>Android APK v1.0.1 · SHA-256 verified · iPhone via web app</small>
          </div>
          <a href="/api/app/apk" className={BTN_PRIMARY_NONE} download><Icon name="android" size={17} /> Download for Android</a>
        </div>
        <p className="inline-flex items-center gap-[6px] flex-wrap [font-family:ui-monospace,'SFMono-Regular',Menlo,monospace] text-[10px] text-muted [&_code]:p-[3px_7px] [&_code]:rounded-[7px] [&_code]:bg-[color-mix(in_srgb,var(--ap-ink)_5%,transparent)] [&_code]:[overflow-wrap:anywhere]" style={{ marginTop: 10 }}>
          SHA-256 <code>{APK_SHA}</code> <CopyButton text={APK_SHA} label="Copy" className={BTN_GHOST_SM} />
        </p>

        <div className={SECTION_HEAD} style={{ marginTop: 22 }}>
          <h2><Icon name="info" size={18} /> Frequently asked questions</h2>
        </div>
        <div className="mt-[18px] [&_details]:rounded-[16px] [&_details]:border [&_details]:border-[var(--ap-border)] [&_details]:bg-[var(--ap-card-bg)] [&_details]:overflow-hidden [&_details+details]:mt-[8px] [&_summary]:[list-style:none] [&_summary]:flex [&_summary]:items-center [&_summary]:justify-between [&_summary]:gap-[10px] [&_summary]:p-[12px_14px] [&_summary]:text-[13px] [&_summary]:font-[690] [&_summary]:cursor-pointer [&_summary::-webkit-details-marker]:hidden [&_summary_svg]:text-muted [&_summary_svg]:[transition:transform_.22s_ease] [&_summary_svg]:flex-none [&_details[open]_summary_svg]:rotate-180 [&_details[open]_summary_svg]:text-[color:var(--ap-violet)]">
          {FAQS.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>{f.q} <Icon name="chevronDown" size={16} /></summary>
              <div className="p-[0_14px_13px] text-[12px] text-muted leading-[1.6] [animation:ap-fade-in_.22s_ease_both]">{f.a}</div>
            </details>
          ))}
        </div>
      </div>
    );
}
