'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Robot from '../Robot.js';
import { useApi, api, toast, publishBalance, celebrate, ErrorBox, Modal, reducedMotion } from '../ui.js';
import EmotradexLoader from '../EmotradexLoader.js';
import { peso, nicePhone, fmtDate, fmtDateTime } from '../../lib/format.js';
import { MSVG } from './msvgs.js';

const raw = (html) => ({ dangerouslySetInnerHTML: { __html: html } });
const Msvg = ({ html, className = '' }) => (
  <span className={`msvg${className ? ` ${className}` : ''}`} aria-hidden="true" {...raw(html)} />
);


const BTN_PRIMARY_BLOCK = `relative overflow-hidden inline-flex items-center justify-center gap-[7px] h-[42px] px-[18px] rounded-full border border-line bg-[color:color-mix(in_srgb,var(--surface,#fff)_86%,transparent)] text-ink text-[13.5px] font-[680] tracking-[-.005em] cursor-pointer whitespace-nowrap [transition:transform_.16s_ease,box-shadow_.2s_ease,background_.2s_ease,border-color_.2s_ease,opacity_.2s_ease] hover:[transform:translateY(-1px)] hover:border-[color-mix(in_srgb,var(--ap-ink)_22%,transparent)] active:[transform:scale(.97)] disabled:opacity-[.52] disabled:cursor-not-allowed disabled:[transform:none]! [&[aria-disabled=true]]:opacity-[.52] [&[aria-disabled=true]]:cursor-not-allowed [&[aria-disabled=true]]:[transform:none]! text-[#1A110B]! dark:text-[#150D09]! [background:var(--ap-grad)]! [border-color:transparent]! shadow-[0_12px_24px_-12px_rgba(220,137,107,.8),inset_0_1px_0_rgba(255,255,255,.35)]! hover:shadow-[0_16px_28px_-12px_rgba(220,137,107,.9),inset_0_1px_0_rgba(255,255,255,.45)]! w-full`;
const STEPS = `flex flex-col gap-3 mb-[14px]`;
const STEP = `flex gap-3 items-start [&_b]:block [&_b]:text-[13.5px] [&_b]:font-[680] [&_b]:mb-[2px] [&_p]:text-[12px] [&_p]:leading-[1.5] [&_p]:text-muted`;
const STEP_N = `w-[30px] h-[30px] rounded-[10px] grid place-items-center flex-none text-[12px] font-[750] text-[color:var(--ap-violet)] bg-[var(--ap-violet-soft)]`;

const CALC_AMOUNTS = [300, 1500, 5000, 20000];
const TEMPLATE_KEYS = ['casual', 'family', 'short'];
const TEMPLATE_LABELS = { casual: 'Casual', family: 'Family', short: 'Short' };
const MEMBER_TABS = [
  { key: 'l1', level: 1 },
  { key: 'l2', level: 2 },
  { key: 'l3', level: 3 },
];

function messageFor(key, code, link) {
  if (key === 'family') {
    return `Para sa pamilya, sumali na kayo sa EmotradeX! May robots na kumikita araw-araw. Gamitin ang code ko ${code} para magkasama tayo sa team:\n${link}`;
  }
  if (key === 'short') {
    return `Kumikita araw-araw sa EmotradeX robots. Gamitin ang code ko ${code}:\n${link}`;
  }
  return `Uy, try mo 'to. Dito ako sa EmotradeX ngayon. Sign up ka gamit ang code ko ${code} para magkasama tayo:\n${link}`;
}

function moneyShort(n) {
  const v = Math.abs(Number(n) || 0);
  if (v >= 1000000) {
    const m = v / 1000000;
    return `₱${Number.isInteger(m) ? m : m.toFixed(m >= 100 ? 0 : 1)}M`;
  }
  if (v >= 1000) {
    const k = v / 1000;
    return `₱${Number.isInteger(k) ? k : k.toFixed(k >= 100 ? 0 : 1)}K`;
  }
  return `₱${v.toLocaleString('en-PH', { maximumFractionDigits: 0 })}`;
}

function calcMoney(v) {
  const n = Number(v) || 0;
  return peso(n, { decimals: Number.isInteger(n) ? 0 : 2 });
}

// --- Deterministic pseudo QR built from the referral link (never reuses live QR art) ---
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function buildQrGrid(seedText) {
  const size = 33;
  const grid = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));
  let state = hashString(String(seedText || 'emotradex')) || 0x9e3779b9;
  const rnd = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >>> 17; state >>>= 0;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  const finder = (ox, oy) => {
    for (let dy = -1; dy <= 7; dy++) {
      for (let dx = -1; dx <= 7; dx++) {
        const gx = ox + dx;
        const gy = oy + dy;
        if (gx < 0 || gy < 0 || gx >= size || gy >= size) continue;
        reserved[gy][gx] = 1;
        const inBox = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
        const dark = inBox && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
        grid[gy][gx] = dark ? 1 : 0;
      }
    }
  };
  finder(0, 0);
  finder(size - 7, 0);
  finder(0, size - 7);
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = 1;
    grid[6][i] = i % 2 === 0 ? 1 : 0;
    reserved[i][6] = 1;
    grid[i][6] = i % 2 === 0 ? 1 : 0;
  }
  const ac = size - 7;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const gx = ac + dx;
      const gy = ac + dy;
      reserved[gy][gx] = 1;
      grid[gy][gx] = Math.max(Math.abs(dx), Math.abs(dy)) !== 1 ? 1 : 0;
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (reserved[y][x]) continue;
      grid[y][x] = rnd() < 0.46 ? 1 : 0;
    }
  }
  return grid;
}

function qrPath(grid) {
  const parts = [];
  for (let y = 0; y < grid.length; y++) {
    let x = 0;
    while (x < grid[y].length) {
      if (!grid[y][x]) { x += 1; continue; }
      let run = 1;
      while (x + run < grid[y].length && grid[y][x + run]) run += 1;
      parts.push(`M${x},${y}h${run}v1h-${run}z`);
      x += run;
    }
  }
  return parts.join('');
}

function QrArt({ link, size = 104 }) {
  const d = useMemo(() => qrPath(buildQrGrid(link)), [link]);
  return (
    <svg height={size} width={size} viewBox="0 0 33 33" role="img" aria-label="QR code for your invite link" shapeRendering="crispEdges">
      <path fill="#ffffff" d="M0,0 h33v33H0z" />
      <path fill="#151B33" d={d} />
    </svg>
  );
}

function patchMedal(tier) {
  const num = Math.min(10, Math.max(1, Number(tier.tier) || 1));
  let html = MSVG.referral[14 + num] || MSVG.referral[15];
  const group = num <= 3 ? 'g1' : num <= 6 ? 'g2' : num <= 8 ? 'g3' : 'g4';
  const state = tier.claimed ? 'claimed' : tier.ready ? 'ready' : 'locked';
  const progress = Math.min(100, Math.max(0, Number(tier.progress) || 0));
  const offset = (1 - progress / 100).toFixed(3);
  html = html.replace(/class="tgo-medal[^"]*"/, `class="tgo-medal ${state} ${group}"`);
  html = html.replace(/(class="tgo-ring-fl"[^>]*?)style="stroke-dashoffset:\s*[^"]*"/, `$1style="stroke-dashoffset: ${offset};"`);
  if (state !== 'locked') {
    html = html.replace(
      /<g class="tgo-lock"[\s\S]*?<\/g>/,
      '<g class="tgo-ck" transform="translate(58 58)"><circle r="9"></circle><path d="M-4 0.4l2.7 2.7 5.1-5.4"></path></g>'
    );
  }
  return html;
}

function networkSvg(counts) {
  let html = MSVG.referral[8];
  const l1 = Number(counts.l1) || 0;
  const l2 = Number(counts.l2) || 0;
  const l3 = Number(counts.l3) || 0;
  html = html.replace(
    /aria-label="[^"]*"/,
    `aria-label="Your network: ${l1} friends you invited, ${l2} of their invitees, ${l3} one level further."`
  );
  if (l1 > 0) html = html.replaceAll('class="tm-net-n l1"', 'class="tm-net-n l1 on"');
  if (l2 > 0) html = html.replaceAll('class="tm-net-n l2"', 'class="tm-net-n l2 on"');
  if (l3 > 0) html = html.replaceAll('class="tm-net-n l3"', 'class="tm-net-n l3 on"');
  return html;
}

function memberLevel(ref) {
  const m = /^l([123])$/i.exec(String(ref || ''));
  return m ? Number(m[1]) : 1;
}

export default function ReferralMobile() {
  const { data, loading, error, reload, setData } = useApi('/api/referral');

  const [calcAmount, setCalcAmount] = useState(300);
  const [templateKey, setTemplateKey] = useState('casual');
  const [memberLevelState, setMemberLevelState] = useState(1);
  const [commTab, setCommTab] = useState(2);
  const [feedOpen, setFeedOpen] = useState(false);
  const [howOpen, setHowOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [qrToast, setQrToast] = useState({ text: '', bad: false });
  const [claiming, setClaiming] = useState(null);

  const inviteRef = useRef(null);
  const timers = useRef({ toast: null, link: null, code: null });

  useEffect(() => () => {
    for (const t of Object.values(timers.current)) if (t) clearTimeout(t);
  }, []);

  if (loading && !data) return <div className="dash"><EmotradexLoader /></div>;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  const code = data.code || '';
  const link = data.link || '';
  const counts = data.counts || { l1: 0, l2: 0, l3: 0, total: 0 };
  const members = data.members || [];
  const pcts = data.pcts || [0, 0, 0];
  const byLevel = data.commissions_by_level || { l1: 0, l2: 0, l3: 0 };
  const feed = data.commission_feed || [];
  const tiers = data.goals?.tiers || [];
  const goalsEnabled = data.goals?.enabled !== false;
  const teamVolume = Number(data.team_volume) || 0;
  const activeMembers = members.filter((m) => m.active).length;
  const claimedCount = tiers.filter((t) => t.claimed).length;
  const nextTier = tiers.find((t) => !t.claimed) || null;
  const calcValues = pcts.map((p) => (Number(calcAmount) * Number(p || 0)) / 100);
  const templateText = messageFor(templateKey, code, link);
  const levelMembers = members.filter((m) => Number(m.level) === Number(memberLevelState));

  const commTabs = [
    { label: 'Today', value: Number(data.commissions_today) || 0 },
    { label: 'This week', value: Number(data.commissions_week) || 0 },
    { label: 'Total', value: Number(data.commissions) || 0 },
  ];
  const activeComm = commTabs[commTab] || commTabs[2];

  // Feed is filtered to match the selected commission period.
  const now = new Date();
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const manilaNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Manila' }));
  const mondayOffset = (manilaNow.getDay() + 6) % 7;
  const weekStartKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(now.getTime() - mondayOffset * 86400000)
  );
  const feedRows = feed.filter((r) => {
    if (commTab === 2) return true;
    let key = '';
    try {
      key = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(r.created_at));
    } catch { return false; }
    return commTab === 0 ? key === todayKey : key >= weekStartKey;
  });

  function showToast(text, bad = false) {
    setQrToast({ text, bad });
    if (timers.current.toast) clearTimeout(timers.current.toast);
    timers.current.toast = setTimeout(() => setQrToast({ text: '', bad: false }), 2600);
  }

  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    return legacyCopy(text);
  }

  async function copyLink() {
    const ok = await copyText(link);
    if (!ok) {
      showToast('Could not copy the link. Long-press to select it instead.', true);
      toast('Could not copy the invite link.', 'error');
      return;
    }
    setLinkCopied(true);
    showToast('Invite link copied');
    if (timers.current.link) clearTimeout(timers.current.link);
    timers.current.link = setTimeout(() => setLinkCopied(false), 1800);
  }

  async function copyCode() {
    const ok = await copyText(code);
    if (!ok) {
      showToast('Could not copy the code. Long-press to select it instead.', true);
      toast('Could not copy the referral code.', 'error');
      return;
    }
    setCodeCopied(true);
    showToast('Referral code copied');
    if (timers.current.code) clearTimeout(timers.current.code);
    timers.current.code = setTimeout(() => setCodeCopied(false), 1800);
  }

  async function copyMessage() {
    const ok = await copyText(templateText);
    if (!ok) {
      showToast('Could not copy the message. Long-press to select it instead.', true);
      toast('Could not copy the message.', 'error');
      return;
    }
    showToast('Message copied');
  }

  async function saveQr() {
    try {
      const grid = buildQrGrid(link);
      const size = 33;
      const scale = 12;
      const pad = 3 * scale;
      const dim = size * scale + pad * 2;
      const canvas = document.createElement('canvas');
      canvas.width = dim;
      canvas.height = dim;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not available');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, dim, dim);
      ctx.fillStyle = '#151B33';
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (grid[y][x]) ctx.fillRect(pad + x * scale, pad + y * scale, scale, scale);
        }
      }
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Could not render QR image');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `emotradex-qr-${code || 'team'}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('QR code saved');
    } catch {
      showToast('Could not save the QR code. Long-press it to save instead.', true);
      toast('Could not save the QR code.', 'error');
    }
  }

  function inviteFriend() {
    const el = inviteRef.current || document.getElementById('tm-invite');
    if (el) el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    else showToast('Your invite card is just above.', true);
  }

  async function onTierClick(tier) {
    const state = tier.claimed ? 'claimed' : tier.ready ? 'ready' : 'locked';
    if (state === 'claimed') {
      toast(`Tier ${tier.tier} reward already claimed`);
      return;
    }
    if (state === 'locked') {
      const remain = Math.max(0, Number(tier.target) - teamVolume);
      toast(`${peso(remain, { decimals: 0 })} more team volume to unlock Tier ${tier.tier}.`);
      return;
    }
    if (claiming) return;
    setClaiming(tier.tier);
    try {
      const res = await api('/api/referral', { method: 'POST', body: { action: 'claim_goal', tier: tier.tier } });
      if (res.balance != null) publishBalance(res.balance);
      setData((prev) => ({
        ...prev,
        ...(res.referral || {}),
        balance: res.balance ?? prev?.balance ?? 0,
        settings: prev?.settings,
      }));
      toast(`Team goal reward claimed: +${peso(res.amount ?? (tier.reward || 0))}`);
      celebrate({ coins: true, count: 90 });
    } catch (err) {
      toast(err.message || 'Could not claim this reward.', 'error');
      reload({ silent: true });
    } finally {
      setClaiming(null);
    }
  }

  function onQrKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setQrOpen(true);
    }
  }

  const netHtml = networkSvg(counts);

  return (
    <div className="dash tm">
      <header className="tm-head tm-in" style={{ '--i': 0 }}>
        <h1>My team</h1>
        <p>Invite friends, grow three levels, earn when they activate their first bot.</p>
      </header>

      <div className="tm-grid">
        <div className="tm-col">
          {/* Hero */}
          <section className="tm-hero tm-in o1" aria-label="Team size" style={{ '--i': 1 }}>
            <i className="tm-hero-glow" aria-hidden="true" />
            <div className="tm-hero-top">
              <div className="tm-hero-n">
                <small>Total members</small>
                <b className="num" aria-live="polite">{counts.total || 0}</b>
                <span>across 3 levels</span>
              </div>
              <div className="tm-hero-bot">
                <Robot kind="zippy" size={118} talk hover glow="#7CEBFF" />
              </div>
            </div>
            <div className="tm-tiles">
              <div>
                <small>Direct members</small>
                <b className="num">{counts.l1 || 0}</b>
              </div>
              <div>
                <small>Active members</small>
                <b className="num">{activeMembers}</b>
              </div>
              <div title={peso(teamVolume, { decimals: 0 })}>
                <small>Team activations</small>
                <b className="num">{peso(teamVolume, { decimals: 0 })}</b>
              </div>
            </div>
          </section>

          {/* Invite friends */}
          <section
            id="tm-invite"
            className="tm-card tm-invite tm-in o2"
            aria-labelledby="tm-i-h"
            style={{ '--i': 2 }}
            ref={inviteRef}
          >
            <header className="tm-card-h">
              <h2 id="tm-i-h">Invite friends</h2>
            </header>

            <div className="tm-pill">
              <span className="tm-pill-t" data-notranslate="true">{link}</span>
              <button type="button" className={`tm-btn grad${linkCopied ? ' done' : ''}`} onClick={copyLink}>
                <span className="tm-ck" aria-hidden="true"><Msvg html={MSVG.referral[1]} /></span>
                <span>Copy invite link</span>
              </button>
            </div>

            <div className="tm-inv-row">
              <div
                className="tm-qr"
                role="button"
                tabIndex={0}
                aria-label="Show QR code"
                aria-haspopup="dialog"
                onClick={() => setQrOpen(true)}
                onKeyDown={onQrKeyDown}
              >
                <QrArt link={link} size={104} />
                <i className="tm-qr-scan" aria-hidden="true" />
                <span className="tm-qr-zoom" aria-hidden="true"><Msvg html={MSVG.referral[3]} /></span>
              </div>
              <div className="tm-code">
                <small>Your code</small>
                <button
                  type="button"
                  className={`tm-code-b${codeCopied ? ' done' : ''}`}
                  aria-label={`Copy your code ${code}`}
                  onClick={copyCode}
                >
                  <b className="num" data-notranslate="true">{code}</b>
                  <em aria-hidden="true"><Msvg html={MSVG.referral[4]} /></em>
                </button>
                <div className="tm-qr-acts">
                  <button type="button" className="tm-btn grad sm" aria-describedby="tm-qr-toast" onClick={saveQr}>
                    <Msvg html={MSVG.referral[5]} />Save QR code
                  </button>
                  <button type="button" className="tm-btn soft sm" onClick={copyLink}>
                    <Msvg html={MSVG.referral[6]} />Copy link
                  </button>
                </div>
              </div>
            </div>

            <span
              id="tm-qr-toast"
              className={`tm-toast${qrToast.text ? ' on' : ''}${qrToast.bad ? ' bad' : ''}`}
              role="status"
              aria-live="polite"
            >
              {qrToast.text}
            </span>
            <p className="tm-hint" aria-live="polite">
              Anyone who signs up with your link joins your team on Level 1 automatically.
            </p>

            <div className="tm-msg">
              <div className="tm-msg-h">
                <small>Send it in your words</small>
                <div
                  className="tm-seg"
                  role="tablist"
                  aria-label="Message style"
                  style={{ '--n': 3, '--k': TEMPLATE_KEYS.indexOf(templateKey) }}
                >
                  <i className="tm-seg-th" aria-hidden="true" />
                  {TEMPLATE_KEYS.map((k) => {
                    const on = templateKey === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        className={on ? 'on' : ''}
                        onClick={() => setTemplateKey(k)}
                      >
                        {TEMPLATE_LABELS[k]}
                      </button>
                    );
                  })}
                </div>
              </div>
              <pre data-notranslate="true">{templateText}</pre>
              <div className="tm-msg-a">
                <button type="button" className="tm-btn ghost sm" onClick={copyMessage}>Copy message</button>
              </div>
            </div>
          </section>

          {/* Commission per level */}
          <section className="tm-card tm-in o3" aria-labelledby="tm-lv-h" style={{ '--i': 3 }}>
            <header className="tm-card-h">
              <div>
                <h2 id="tm-lv-h">Commission per level</h2>
                <p>{pcts[0]}% · {pcts[1]}% · {pcts[2]}% of a friend’s first bot, paid from our side. Never taken from them.</p>
              </div>
              <button type="button" className="tm-info" aria-haspopup="dialog" onClick={() => setHowOpen(true)}>
                <Msvg html={MSVG.referral[7]} />How it works
              </button>
            </header>

            <span className="msvg" {...raw(netHtml)} />

            <div className="tm-ex" role="group" aria-label="Example first bot">
              <span>If a friend’s first bot is</span>
              <div className="tm-chips">
                {CALC_AMOUNTS.map((amt) => {
                  const on = calcAmount === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      className={on ? 'on' : ''}
                      aria-pressed={on}
                      onClick={() => setCalcAmount(amt)}
                    >
                      {peso(amt, { decimals: 0 })}
                    </button>
                  );
                })}
              </div>
            </div>

            <ol className="tm-lvs">
              {[
                { key: 'l1', title: 'Friends you invite', desc: 'your direct invites', count: counts.l1 || 0 },
                { key: 'l2', title: 'Their invitees', desc: 'who your friends invite', count: counts.l2 || 0 },
                { key: 'l3', title: 'One level further', desc: 'who they invite in turn', count: counts.l3 || 0 },
              ].map((row, i) => {
                const pct = Number(pcts[i] || 0);
                const earned = Number(byLevel[row.key] || 0);
                const memberCount = Number(row.count) || 0;
                const sub = `Level ${i + 1} · ${row.desc} · ${memberCount} ${memberCount === 1 ? 'member' : 'members'}`;
                return (
                  <li key={row.key} className={`tm-lvr l${i + 1}`} style={{ '--i': i }}>
                    <span className="tm-lv-badge num">{pct}%</span>
                    <div className="tm-lv-b">
                      <b>{row.title}</b>
                      <small title={sub}>{sub}</small>
                    </div>
                    <div className="tm-lv-r">
                      <b className="num">+{calcMoney(calcValues[i])}</b>
                      <small className="num">earned {peso(earned)}</small>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Team commissions */}
          <section className="tm-card tm-comm tm-in o5" aria-labelledby="tm-c-h" style={{ '--i': 3 }}>
            <header className="tm-card-h">
              <h2 id="tm-c-h">Team commissions</h2>
              <button
                type="button"
                className="tm-link"
                aria-expanded={feedOpen}
                onClick={() => setFeedOpen((v) => !v)}
              >
                Details <span aria-hidden="true">→</span>
              </button>
            </header>
            <b className="tm-comm-amt num" aria-live="polite">{peso(activeComm.value)}</b>
            <div className="tm-seg" role="tablist" aria-label="Period" style={{ '--n': 3, '--k': commTab }}>
              <i className="tm-seg-th" aria-hidden="true" />
              {commTabs.map((t, i) => {
                const on = commTab === i;
                return (
                  <button
                    key={t.label}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    className={on ? 'on' : ''}
                    onClick={() => setCommTab(i)}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
            <div className={`tm-feed-wrap${feedOpen ? ' open' : ''}`}>
              <div className="tm-feed-in">
                {feedRows.length ? (
                  <ul className="tm-feed">
                    {feedRows.map((r, i) => {
                      const lv = memberLevel(r.ref);
                      return (
                        <li key={r.id ?? `${r.created_at}-${i}`}>
                          <span className={`tm-av l${lv}`} aria-hidden="true">₱</span>
                          <div>
                            <b>{r.note || 'Team commission'}</b>
                            <small>Level {lv} · {fmtDateTime(r.created_at)}</small>
                          </div>
                          <b className="num">+{peso(r.amount || 0)}</b>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="tm-muted">
                    {feed.length
                      ? 'No commissions in this period yet.'
                      : 'No commissions yet. When someone in your team activates their first bot, the entry shows up here the moment it clears.'}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Team members */}
          <section className="tm-card tm-in o8" aria-labelledby="tm-m-h" style={{ '--i': 4 }}>
            <header className="tm-card-h">
              <h2 id="tm-m-h">Team members</h2>
            </header>
            <div className="tm-seg" role="tablist" aria-label="Level" style={{ '--n': 3, '--k': memberLevelState - 1 }}>
              <i className="tm-seg-th" aria-hidden="true" />
              {MEMBER_TABS.map((tab) => {
                const on = memberLevelState === tab.level;
                const count = Number(counts[tab.key] || 0);
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    className={on ? 'on' : ''}
                    onClick={() => setMemberLevelState(tab.level)}
                  >
                    L{tab.level} · {count}
                  </button>
                );
              })}
            </div>

            {levelMembers.length ? (
              <ul className="tm-mem">
                {levelMembers.map((m, i) => {
                  const name = m.full_name || nicePhone(m.username) || 'Member';
                  const initial = String(name).trim().charAt(0).toUpperCase() || 'M';
                  return (
                    <li key={`${m.username}-${i}`} style={{ '--i': i }}>
                      <span className={`tm-av l${m.level || memberLevelState}`} aria-hidden="true">{initial}</span>
                      <div>
                        <b>{name}</b>
                        <small>{nicePhone(m.username)} · Joined {fmtDate(m.joined_at, { year: false })}</small>
                      </div>
                      <span className="tm-mem-r">
                        <b className="num">{peso(m.invested || 0, { decimals: 0 })}</b>
                        <small>L{m.level || memberLevelState} · {m.active ? 'Active' : 'Invited'}</small>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="tm-empty">
                <div className="tm-lounge" aria-hidden="true">
                  <Msvg html={MSVG.referral[9]} />
                  <div className="tm-lounge-bot">
                    <Robot kind="sprout" size={84} sleep glow="#7CFFE3" />
                    <span className="tm-z">z</span>
                    <span className="tm-z b">z</span>
                  </div>
                  <Msvg html={MSVG.referral[11]} />
                  <i className="tm-rug" />
                </div>
                <p>No members yet. Share your invitation code to build your team.</p>
                <button type="button" className="tm-btn ghost sm" onClick={inviteFriend}>Invite a friend</button>
              </div>
            )}
          </section>
        </div>

        <div className="tm-col">
          {/* Good to know */}
          <section className="tm-card tm-rules tm-in o4" aria-labelledby="tm-r-h" style={{ '--i': 3 }}>
            <h2 id="tm-r-h">Good to know</h2>
            <ul>
              <li>
                <i className="num">1</i>
                <span>You earn once per friend, when they activate their <b>first bot</b>. Their later bots don’t pay commission.</span>
              </li>
              <li>
                <i className="num">2</i>
                <span>
                  Three levels: <b>{pcts[0]}%</b> from friends you invite, <b>{pcts[1]}%</b> from their invitees, <b>{pcts[2]}%</b> one level further.
                </span>
              </li>
              <li>
                <i className="num">3</i>
                <span>Commission is paid from our side, never taken from your friends, and lands in your wallet.</span>
              </li>
              <li>
                <i className="num">4</i>
                <span>Anyone who signs up with your link or code joins your team right away, even before their first bot.</span>
              </li>
            </ul>
          </section>

          {/* How referrals work */}
          <button
            type="button"
            className="tm-card tm-howc tm-in o6"
            aria-haspopup="dialog"
            style={{ '--i': 4 }}
            onClick={() => setHowOpen(true)}
          >
            <span className="tm-howc-art" aria-hidden="true">
              <Robot kind="sprout" size={60} glow="#7CFFE3" />
              <em>₱</em>
            </span>
            <span>
              <b>How referrals work</b>
              <small>{pcts[0]}% · {pcts[1]}% · {pcts[2]}% commission when a friend activates their first bot</small>
            </span>
            <span className="tm-go" aria-hidden="true">→</span>
          </button>

          {/* Team goals */}
          <section
            id="team-goals"
            className="tm-card tgo tm-in o7"
            aria-labelledby="tgo-h"
            style={{ scrollMarginTop: '72px', '--i': 5 }}
          >
            <span className="msvg" aria-hidden="true" {...raw(MSVG.referral[13])} />
            <header className="tgo-h">
              <span className="tgo-trophy" aria-hidden="true"><Msvg html={MSVG.referral[14]} /></span>
              <div className="tgo-h-t">
                <h2 id="tgo-h">Team goals</h2>
                <p>Total bot activations of your level 1 to 3 team. Each tier can be claimed once.</p>
              </div>
              <span className="tgo-chip num" aria-label={`${claimedCount} of ${tiers.length} tiers claimed`}>
                {claimedCount}/{tiers.length}
              </span>
            </header>
            <div className="tgo-strip" aria-live="polite">
              {goalsEnabled && tiers.length ? (
                <>
                  Team activations <b className="num">{peso(teamVolume, { decimals: 0 })}</b>
                  {nextTier ? (
                    <>
                      {' · '}<b className="num">{peso(nextTier.target, { decimals: 0 })}</b> to Tier {nextTier.tier}
                    </>
                  ) : (
                    <> · all tiers claimed</>
                  )}
                </>
              ) : (
                'Team goals aren’t available right now.'
              )}
            </div>
            <div className="tgo-rail-wrap">
              <div className="tgo-rail" role="list" aria-busy={claiming != null}>
                {goalsEnabled && tiers.map((t, i) => {
                  const state = t.claimed ? 'claimed' : t.ready ? 'ready' : 'locked';
                  const progress = Math.min(100, Math.max(0, Number(t.progress) || 0));
                  const aria = `Tier ${t.tier}, reward ${peso(t.reward, { decimals: 0 })}, target ${peso(t.target, { decimals: 0 })}: ${
                    state === 'claimed' ? 'claimed' : state === 'ready' ? 'ready to claim' : 'not reached'
                  }`;
                  return (
                    <div key={t.tier} role="listitem" className={`tgo-item ${state}`} style={{ '--i': i }}>
                      <span className="tgo-seg" aria-hidden="true">
                        <i style={{ '--p': progress / 100 }} />
                      </span>
                      <button
                        type="button"
                        className="tgo-tile"
                        aria-label={aria}
                        disabled={claiming === t.tier}
                        onClick={() => onTierClick(t)}
                      >
                        <span className="tgo-halo" aria-hidden="true" />
                        <span className="msvg" aria-hidden="true" {...raw(patchMedal(t))} />
                        <b>Tier {t.tier}</b>
                        <span className="tgo-rw num">{peso(t.reward, { decimals: 0 })}</span>
                        <small className="num">{moneyShort(t.target)}</small>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>

      <Modal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="Your QR code"
        sub="Friends can scan this to sign up with your referral code."
        size="sm"
      >
        <div style={{ display: 'grid', justifyItems: 'center', gap: 12 }}>
          <div className="tm-qr" style={{ padding: 14 }}>
            <QrArt link={link} size={220} />
          </div>
          <div className="tm-code" style={{ width: '100%' }}>
            <button
              type="button"
              className={`tm-code-b${codeCopied ? ' done' : ''}`}
              aria-label={`Copy your code ${code}`}
              onClick={copyCode}
            >
              <b className="num" data-notranslate="true">{code}</b>
              <em aria-hidden="true"><Msvg html={MSVG.referral[4]} /></em>
            </button>
          </div>
          <button type="button" className="tm-btn grad" style={{ width: '100%' }} onClick={copyLink}>
            <span className="tm-ck" aria-hidden="true"><Msvg html={MSVG.referral[1]} /></span>
            <span>Copy invite link</span>
          </button>
        </div>
      </Modal>

      <Modal
        open={howOpen}
        onClose={() => setHowOpen(false)}
        title="How referrals work"
        sub="Three levels — one growing team"
      >
        <div className={STEPS}>
          <div className={STEP}>
            <span className={STEP_N}>1</span>
            <div><b>Your friend uses your code at sign-up</b><p>They become your Level 1 member for life.</p></div>
          </div>
          <div className={STEP}>
            <span className={STEP_N}>2</span>
            <div><b>You earn on their first robot</b><p>{pcts[0]}% on Level 1, {pcts[1]}% on Level 2 (invited by your L1) and {pcts[2]}% on Level 3 (invited by your L2). Commission lands in your wallet instantly.</p></div>
          </div>
          <div className={STEP}>
            <span className={STEP_N}>3</span>
            <div><b>Hit team volume goals</b><p>Your team’s combined robot investments raise your team volume. Claim cash rewards from Team goals as each tier unlocks.</p></div>
          </div>
        </div>
        <button type="button" className={BTN_PRIMARY_BLOCK} onClick={() => setHowOpen(false)}>Got it</button>
      </Modal>
    </div>
  );
}
