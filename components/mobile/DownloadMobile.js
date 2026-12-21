'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Robot from '../Robot.js';
import { MSVG } from './msvgs.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });

const APK = {
  version: '1.0.1',
  updated: '2026-12-15',
  bytes: 622065,
  sha256: 'b7fbdacf568b689c2eb49a81207c0856fcab9f9fd3341bab1ab0c47c12c56860',
  minAndroid: '7.0',
  downloadName: 'EmotradeX-1.0.1.apk',
};

const APK_URL = '/api/app/apk';
const WEBCLIP_URL = '/api/app/webclip?mode=web';
const ICON = '/brand/emotradex-webclip-180.png?v=3';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmtSize(bytes = APK.bytes) {
  const mb = bytes / 1e6;
  return `${mb < 1 ? mb.toFixed(1) : mb.toFixed(mb < 10 ? 1 : 0)} MB`;
}

function fmtDate(iso = APK.updated) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[(m || 1) - 1]} ${d}, ${y}`;
}

function svgAt(index, size) {
  let html = MSVG.download[index] || '';
  if (size) {
    html = html
      .replace(/width="[^"]*"/, `width="${size}"`)
      .replace(/height="[^"]*"/, `height="${size}"`);
  }
  return html;
}

function Ico({ i, s, className = '' }) {
  return <span className={`msvg${className ? ` ${className}` : ''}`} aria-hidden="true" {...raw(svgAt(i, s))} />;
}

function PlusSquare({ s = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M12 8.5v7M8.5 12h7" />
    </svg>
  );
}

function ShareArrow({ s = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M8 7l4-4 4 4" />
      <path d="M8 10.5H6.5A1.5 1.5 0 005 12v7.5A1.5 1.5 0 006.5 21h11a1.5 1.5 0 001.5-1.5V12a1.5 1.5 0 00-1.5-1.5H16" />
    </svg>
  );
}

function Screen({ kind, children }) {
  return <span className={`dl-scr ${kind}`} aria-hidden="true" data-notranslate="">{children}</span>;
}

const IN_APP_UA = /(?:EMOTRADEX|BOT-A)\//i;
const IN_APP_BROWSER = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\/|YaBrowser|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger|Twitter|TikTok|musical_ly|BytedanceWebview|Snapchat|Pinterest|LinkedInApp|Viber|KAKAOTALK/i;

function isStandaloneApp() {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
  const standalone = window.matchMedia ? window.matchMedia('(display-mode: standalone)').matches : false;
  return IN_APP_UA.test(navigator.userAgent) || standalone || navigator.standalone === true;
}

function detectPlatform() {
  if (isStandaloneApp()) return { kind: 'app' };
  if (typeof navigator === 'undefined') return null;

  const ua = navigator.userAgent;
  let found = null;
  if (/android/i.test(ua)) {
    found = { os: 'android' };
  } else if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) {
    found = {
      os: 'ios',
      safari: !IN_APP_BROWSER.test(ua) && /Safari\//i.test(ua) && /Version\//i.test(ua),
    };
  }
  if (!found) return { kind: 'desktop' };
  return found.os === 'ios' ? { kind: 'ios', safari: found.safari } : { kind: 'android' };
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const ANDROID_STEPS = [
  {
    t: 'Tap Download',
    d: 'When it finishes, tap Open on the notification, or find the file in Downloads.',
    ill: (
      <Screen kind="apk">
        <span className="dl-scr-bar"><i>9:41</i><i className="dots" /></span>
        <span className="dl-noti">
          <span className="dl-noti-ic"><Ico i={7} s={11} /></span>
          <span className="dl-noti-tx">
            <b>{APK.downloadName}</b>
            <small>Download complete</small>
            <span className="dl-noti-pb"><i /></span>
          </span>
        </span>
        <span className="dl-scr-chip tap">Open</span>
      </Screen>
    ),
  },
  {
    t: 'Allow from this source',
    d: 'First time only: your phone asks before installing apps from outside the Play Store. Tap Settings, turn on Allow from this source, then go back.',
    ill: (
      <Screen kind="allow">
        <span className="dl-scr-hd">Install unknown apps</span>
        <span className="dl-set-row"><i className="dl-chrome" /><b>Chrome</b></span>
        <span className="dl-set-row hi"><b>Allow from this source</b><i className="dl-tgl" /></span>
      </Screen>
    ),
  },
  {
    t: 'Tap Install, then Open',
    d: 'Log in with your EmotradeX account. Your fleet is waiting.',
    ill: (
      <Screen kind="inst">
        <span className="dl-dlg">
          <img src={ICON} alt="" width="22" height="22" />
          <b>EmotradeX</b>
          <small>Do you want to install this app?</small>
          <span className="dl-dlg-btns"><i>Cancel</i><i className="tap">Install</i></span>
        </span>
      </Screen>
    ),
  },
];

const IOS_STEPS = [
  {
    t: 'Tap Add to Home Screen, then Allow',
    d: 'Safari asks to download the EmotradeX profile. It only adds the app icon.',
    ill: (
      <Screen kind="iallow">
        <span className="dl-dlg ios">
          <small>This website is trying to download a configuration profile. Do you want to allow this?</small>
          <span className="dl-dlg-btns ios"><i>Ignore</i><i className="tap">Allow</i></span>
        </span>
      </Screen>
    ),
  },
  {
    t: 'Open Settings, tap Profile Downloaded',
    d: 'It is right under your name. Tap Install and enter your passcode.',
    ill: (
      <Screen kind="iset">
        <span className="dl-scr-hd ios">Settings</span>
        <span className="dl-set-row ios"><i className="dl-ava" /><b>Juan D.</b></span>
        <span className="dl-set-row ios hi"><b>Profile Downloaded</b><i className="dl-chev">›</i></span>
        <span className="dl-set-row ios dim"><i className="dl-sq" /><b>General</b></span>
      </Screen>
    ),
  },
  {
    t: 'Open EmotradeX from your Home Screen',
    d: "It opens full screen, like an app. Log in once and you're set.",
    ill: (
      <Screen kind="ihome">
        <span className="dl-hs">
          {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
          <img className="pop" src={ICON} alt="" width="18" height="18" />
        </span>
      </Screen>
    ),
  },
];

const SHARE_STEPS = [
  {
    t: 'Open in Safari',
    d: 'Tap the Share button.',
    ill: (
      <Screen kind="saf">
        <span className="dl-saf-page">
          <img src={ICON} alt="" width="16" height="16" />
          <i />
          <i />
        </span>
        <span className="dl-saf-url">emotradex</span>
        <span className="dl-saf-bar">
          <i>‹</i>
          <i>›</i>
          <b className="tap"><ShareArrow s={11} /></b>
          <i>□</i>
        </span>
      </Screen>
    ),
  },
  {
    t: 'Add to Home Screen',
    d: "Scroll the menu a little if you don't see it.",
    ill: (
      <Screen kind="sheet">
        <span className="dl-sheet">
          <span className="dl-sheet-row"><b>Copy</b><i>⧉</i></span>
          <span className="dl-sheet-row hi tap"><b>Add to Home Screen</b><i>⊞</i></span>
          <span className="dl-sheet-row"><b>Add Bookmark</b><i>□</i></span>
        </span>
      </Screen>
    ),
  },
  {
    t: 'Tap Add',
    d: 'The EmotradeX icon lands on your Home Screen.',
    ill: (
      <Screen kind="add">
        <span className="dl-add-hd">
          <i>Cancel</i>
          <b>Add to Home Screen</b>
          <i className="tap">Add</i>
        </span>
        <span className="dl-add-row">
          <img src={ICON} alt="" width="20" height="20" />
          <b>EmotradeX</b>
        </span>
      </Screen>
    ),
  },
];

const ANDROID_FAQS = [
  {
    q: 'App not installed',
    a: 'An older EmotradeX app is usually in the way, or the phone is short on space. Uninstall the old EmotradeX app, free up a little space, then download again.',
  },
  {
    q: 'Blocked by Play Protect',
    a: "Play Protect warns about every app that doesn't come from the Play Store. Tap More details, then Install anyway. The file is signed by EmotradeX and matches the SHA-256 above.",
  },
  {
    q: "Can't open the file",
    a: "Open your Files or Downloads app and tap the EmotradeX file. If it won't open, download it again in Chrome and wait until it says Download complete.",
  },
];

const IOS_FAQS = [
  {
    q: 'Nothing happens when I tap',
    a: 'The Home Screen install only works in Safari. Copy the link, open Safari, paste it, and try again.',
  },
  {
    q: "I can't find Profile Downloaded",
    a: 'Open Settings, then General, then VPN & Device Management. The EmotradeX profile is there. Tap it, then Install.',
  },
  {
    q: 'It opens Safari instead of full screen',
    a: 'Delete the icon and add it again from Safari, using the Add to Home Screen button above.',
  },
];

const FEATURES = [
  {
    k: 'tap',
    t: 'Opens in one tap',
    d: 'Straight to your fleet from your home screen. No typing the address.',
    i: 9,
  },
  {
    k: 'full',
    t: 'Full screen',
    d: 'No browser bar, more room for your bots and wallet.',
    i: 10,
  },
  {
    k: 'fresh',
    t: 'Always up to date',
    d: 'The app loads the latest EmotradeX every time. Nothing to update by hand.',
    i: 11,
  },
  {
    k: 'safe',
    t: 'Same secure login',
    d: 'Your account, password and wallet, exactly as on the website.',
    i: 12,
  },
];

function Step({ step, index }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <li ref={ref} className={`dl-step${seen ? ' in' : ''}`} style={{ '--i': index }}>
      <span className="dl-rail" aria-hidden="true"><span className="dl-num">{index + 1}</span></span>
      <span className="dl-st"><b>{step.t}</b><small>{step.d}</small></span>
      {step.ill}
    </li>
  );
}

function Stepper({ steps, title, id }) {
  return (
    <section className="dl-card dl-stepper" aria-labelledby={id}>
      <h2 id={id} className="dl-h2">{title}</h2>
      <ol>
        {steps.map((step, i) => <Step key={step.t} step={step} index={i} />)}
      </ol>
    </section>
  );
}

function Faq({ items }) {
  return (
    <section className="dl-card dl-fix" aria-labelledby="dl-fix-h">
      <h2 id="dl-fix-h" className="dl-h2">Having trouble?</h2>
      {items.map((item) => (
        <details key={item.q} name="dl-fix">
          <summary><span>{item.q}</span><Ico i={8} s={16} /></summary>
          <p>{item.a}</p>
        </details>
      ))}
    </section>
  );
}

function Phone({ big }) {
  const size = big ? 150 : 104;
  return (
    <div className="dl-phone" aria-hidden="true" data-notranslate="">
      <div className="dl-phone-in">
        <span className="dl-ph-bar">
          <i>9:41</i>
          <i className="dl-ph-isl" />
          <i className="dots" />
        </span>
        <span className="dl-ph-top">
          <img src={ICON} alt="" width="14" height="14" />
          <b>EmotradeX</b>
          <i className="dl-ph-pill" />
        </span>
        <span className="dl-ph-card">
          <span className="dl-ph-chip"><i />Working</span>
          <span className="dl-ph-bot">
            <Robot
              kind="sprout"
              size={size}
              talk={false}
              glow="#9AFBFF"
              style={{ width: size, height: Math.round((size * 260 / 240) * 100) / 100 }}
            />
          </span>
          <span className="dl-ph-prog"><i /></span>
        </span>
        <span className="dl-ph-row"><i /><i /></span>
        <span className="dl-ph-tabs">
          <i className="on" />
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}

export default function DownloadMobile() {
  const router = useRouter();
  const [detected, setDetected] = useState(null);
  const [platform, setPlatform] = useState('android');
  const [origin, setOrigin] = useState('');
  const [cta, setCta] = useState('idle');
  const [copied, setCopied] = useState('');
  const [stuck, setStuck] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const timers = useRef([]);
  const mainRef = useRef(null);
  const tabRefs = useRef([]);

  useEffect(() => {
    const d = detectPlatform();
    setDetected(d);
    if (d?.kind === 'ios') setPlatform('ios');
    setOrigin(window.location.origin);

    const mq = window.matchMedia?.('(min-width: 1024px)');
    const onMq = () => setIsDesktop(!!mq?.matches);
    onMq();
    mq?.addEventListener?.('change', onMq);

    return () => {
      mq?.removeEventListener?.('change', onMq);
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  useEffect(() => {
    const el = mainRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 80),
      { threshold: 0, rootMargin: '-72px 0px 0px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [detected]);

  const later = (fn, ms) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const startDownload = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setCta('go');
    later(() => setCta('done'), 1500);
    later(() => setCta('idle'), 12000);
  };

  const copy = async (key, text) => {
    if (await copyText(text)) {
      setCopied(key);
      later(() => setCopied(''), 2200);
    }
  };

  const onTabKey = useCallback((e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === 'Home' ? 'android' : (e.key === 'End' || platform === 'android') ? 'ios' : 'android';
    setPlatform(next);
    tabRefs.current[next === 'android' ? 0 : 1]?.focus();
  }, [platform]);

  const kind = detected?.kind ?? 'android';
  const isApp = kind === 'app';
  const isDesk = kind === 'desktop';
  const detectedIos = kind === 'ios';
  const safariOk = detected?.kind !== 'ios' || detected.safari;
  const iosSelected = platform === 'ios';
  const size = fmtSize();
  const updated = fmtDate();
  const downloadLink = origin ? `${origin}/app/download` : '';
  const mismatch = !isApp && !isDesk && !!detected && (iosSelected ? !detectedIos : detectedIos);

  const androidCta = (
    <a
      className={`dl-cta${cta !== 'idle' ? ` ${cta}` : ''}`}
      href={APK_URL}
      onClick={startDownload}
      type="application/vnd.android.package-archive"
    >
      <span className="dl-cta-ic">{cta === 'done' ? <Ico i={5} s={24} /> : <Ico i={3} s={24} />}</span>
      <span className="dl-cta-tx" aria-live="polite">
        <b>{cta === 'go' ? 'Starting download…' : cta === 'done' ? 'Download started' : 'Download for Android'}</b>
        <small>{cta === 'done' ? 'Open it from your notifications' : `Free · ${size} · APK`}</small>
      </span>
      <span className="dl-cta-go">{cta === 'done' ? <Ico i={5} s={18} /> : <Ico i={4} s={18} />}</span>
      <span className="dl-cta-pb" aria-hidden="true" />
    </a>
  );

  const iosCta = (
    <a className="dl-cta ios" href={WEBCLIP_URL}>
      <span className="dl-cta-ic"><Ico i={2} s={24} /></span>
      <span className="dl-cta-tx">
        <b>Add to Home Screen</b>
        <small>Free · one tap, then Allow</small>
      </span>
      <span className="dl-cta-go"><PlusSquare s={18} /></span>
    </a>
  );

  return (
    <div className={`dash dl-pg${stuck && !isApp ? ' stuck' : ''}`}>
      <header className="dl-top">
        <button
          type="button"
          className="dl-back"
          onClick={() => {
            if (window.history.length > 1) router.back();
            else router.push('/app/account');
          }}
          aria-label="Back"
        >
          <Ico i={0} s={20} />
        </button>
        <h1>Get the app</h1>
        {!isApp && (
          <div className={`dl-seg${iosSelected ? ' r' : ''}`} role="tablist" aria-label="Choose your phone">
            <span className="dl-seg-ind" aria-hidden="true" />
            {['android', 'ios'].map((p, i) => (
              <button
                key={p}
                ref={(el) => { tabRefs.current[i] = el; }}
                type="button"
                role="tab"
                id={`dl-tab-${p}`}
                aria-selected={platform === p}
                aria-controls="dl-panel"
                tabIndex={platform === p ? 0 : -1}
                onClick={() => setPlatform(p)}
                onKeyDown={onTabKey}
              >
                <Ico i={p === 'android' ? 3 : 2} s={15} />
                <span>{p === 'android' ? 'Android' : 'iPhone'}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      <div className={`dl-grid${isDesktop ? ' wide' : ''}`}>
        <div className="dl-col">
          <section className="dl-hero" aria-labelledby="dl-name">
            <div className="dl-stage">
              <span className="dl-blob a" aria-hidden="true" />
              <span className="dl-blob b" aria-hidden="true" />
              <span className="dl-coins" aria-hidden="true">
                {Array.from({ length: 6 }, (_, i) => <i key={i} style={{ '--c': i }} />)}
              </span>
              <div className="dl-id">
                <span className="dl-appic"><img src={ICON} alt="" width="72" height="72" /></span>
                <h2 id="dl-name">EmotradeX</h2>
                <p>Your fleet, one tap away</p>
                <span className="dl-free">{iosSelected ? 'iPhone · iPad' : 'Android'} · Free</span>
              </div>
              <Phone big={isDesktop} />
            </div>
            <dl className="dl-facts">
              <div>
                <dt>Size</dt>
                <dd>{iosSelected ? 'No download' : size}</dd>
              </div>
              <div>
                <dt>Version</dt>
                <dd>{`v${APK.version}`}</dd>
              </div>
              <div>
                <dt>Requires</dt>
                <dd>{iosSelected ? 'iOS Safari' : `Android ${APK.minAndroid}+`}</dd>
              </div>
            </dl>
          </section>

          {isApp ? (
            <section className="dl-card dl-inapp" role="status">
              <span className="dl-ok" aria-hidden="true"><Ico i={5} s={22} /></span>
              <span className="dl-st">
                <b>You&apos;re already using the app</b>
                <small>Nothing to install. Everything is right here.</small>
              </span>
              <Link href="/app" className="dl-mini">Home</Link>
            </section>
          ) : (
            <div className="dl-main" id="dl-panel" role="tabpanel" aria-labelledby={`dl-tab-${platform}`} ref={mainRef}>
              {iosSelected && detectedIos && !safariOk && (
                <div className="dl-warn" role="note">
                  <span className="dl-st">
                    <b>Open this page in Safari</b>
                    <small>The Home Screen install only works in Safari, not in Chrome or in-app browsers.</small>
                  </span>
                  <button
                    type="button"
                    className="dl-mini"
                    onClick={() => copy('link', downloadLink)}
                    aria-live="polite"
                  >
                    {copied === 'link' ? 'Copied' : 'Copy link'}
                  </button>
                </div>
              )}

              {mismatch && (
                <p className="dl-note" role="note">
                  {iosSelected
                    ? 'Open this page on your iPhone, in Safari, to add the app.'
                    : 'This file is for Android phones. On iPhone, use the iPhone tab.'}
                </p>
              )}

              {iosSelected ? iosCta : androidCta}

              <p className="dl-meta">
                <span>{`v${APK.version}`}</span>
                <i aria-hidden="true">·</i>
                <span>Updated</span> <span>{updated}</span>
                {!iosSelected && (
                  <>
                    <i aria-hidden="true">·</i>
                    <span>{size}</span>
                  </>
                )}
              </p>

              <ul className="dl-trust" aria-label="Why it's safe">
                {(iosSelected
                  ? ['No App Store needed', 'No ads', 'Always up to date']
                  : ['Signed APK', 'No ads', 'Auto-updates through the website']
                ).map((item) => (
                  <li key={item}><Ico i={5} s={12} /><span>{item}</span></li>
                ))}
              </ul>

              {!iosSelected && (
                <div className="dl-sha">
                  <span className="dl-sha-l">SHA-256</span>
                  <code title={APK.sha256}>{`${APK.sha256.slice(0, 10)}…${APK.sha256.slice(-8)}`}</code>
                  <button
                    type="button"
                    onClick={() => copy('sha', APK.sha256)}
                    aria-label="Copy the SHA-256 checksum"
                    aria-live="polite"
                  >
                    {copied === 'sha' ? <Ico i={5} s={14} /> : <Ico i={6} s={14} />}
                    <span>{copied === 'sha' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {!isApp && (
            iosSelected
              ? <Stepper key="ios" steps={IOS_STEPS} title="Add it in 3 steps" id="dl-steps-ios" />
              : <Stepper key="and" steps={ANDROID_STEPS} title="Install in 3 steps" id="dl-steps-and" />
          )}
        </div>

        <div className="dl-col">
          {!isApp && iosSelected && (
            <section className="dl-card dl-share" aria-labelledby="dl-share-h">
              <div className="dl-share-h">
                <span className="dl-oic"><ShareArrow s={20} /></span>
                <span className="dl-st">
                  <b id="dl-share-h">Or use Safari&apos;s Share button</b>
                  <small>Works on any iPhone or iPad, no profile needed.</small>
                </span>
              </div>
              <ol className="dl-share-steps">
                {SHARE_STEPS.map((step, i) => (
                  <li key={step.t} style={{ '--i': i }}>
                    {step.ill}
                    <b><span className="dl-sn">{i + 1}</span>{step.t}</b>
                    <small>{step.d}</small>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {!isApp && <Faq items={iosSelected ? IOS_FAQS : ANDROID_FAQS} />}

          <section className="dl-why" aria-labelledby="dl-why-h">
            <h2 id="dl-why-h" className="dl-h2 pad">Why install</h2>
            <ul className="dl-feats" tabIndex={0} aria-label="App features">
              {FEATURES.map((feature, i) => (
                <li key={feature.k} className={`dl-feat ${feature.k}`} style={{ '--i': i }}>
                  <span className="dl-fic" aria-hidden="true"><Ico i={feature.i} s={20} /></span>
                  <b>{feature.t}</b>
                  <small>{feature.d}</small>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {!isApp && (
        <div className={`dl-sticky${stuck ? ' on' : ''}`} aria-hidden={!stuck}>
          <img src={ICON} alt="" width="40" height="40" />
          <span className="dl-st">
            <b>EmotradeX</b>
            <small>{iosSelected ? `v${APK.version} · iPhone` : `v${APK.version} · ${size}`}</small>
          </span>
          {iosSelected ? (
            <a className="dl-sticky-btn ios" href={WEBCLIP_URL} tabIndex={stuck ? 0 : -1}>
              <PlusSquare s={16} />
              <span>Add</span>
            </a>
          ) : (
            <a
              className={`dl-sticky-btn${cta === 'done' ? ' done' : ''}`}
              href={APK_URL}
              onClick={startDownload}
              tabIndex={stuck ? 0 : -1}
              type="application/vnd.android.package-archive"
            >
              {cta === 'done' ? <Ico i={5} s={16} /> : <Ico i={13} s={16} />}
              <span>{cta === 'done' ? 'Started' : 'Download'}</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
