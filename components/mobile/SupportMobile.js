'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../ui.js';
import { cn } from '../../lib/utils.js';

const GREETING = 'Hi, this is EmotradeX Support. Just tell us your question and we will answer you here. Our team is monitoring and will step in when needed.';
const LIMIT_NOTE = 'You have sent 5 messages. Please wait for a reply from the team, then you can send again.';
const CLOSED_NOTE = 'This chat is closed. You can still read your messages above. Send a new message to start a chat with support again.';
const SENT_NOTE = 'Sent. A member of our team will reply here shortly.';
const MAX_TRAILING = 5;

const TOPICS = [
  {
    id: 'cashin',
    icon: 'in',
    label: 'How to cash in',
    answer: "Here's how to cash in:\n1. On your Dashboard, tap Cash in.\n2. Choose GCash, QR Ph, Maya or GoTyme and enter the amount (the screen shows the minimum).\n3. Pay in your wallet app and stay on the payment screen until it confirms.\n\nYour cash-in is invested automatically and starts earning after 24 hours — you'll see it under Positions.",
  },
  {
    id: 'cashin_missing',
    icon: 'wait',
    label: 'Cash-in not showing',
    answer: "If you've paid but it isn't showing yet:\n1. Give it a few minutes — confirmation is sometimes delayed.\n2. Check Activity. A pending cash-in is re-checked automatically while the app is open.\n3. Every cash-in has its own payment page. Don't pay an old one again.\n\nStill missing after 10 minutes? Tap Talk to support and have your receipt ready (amount, time, reference number).",
  },
  {
    id: 'withdraw',
    icon: 'out',
    label: 'How to withdraw',
    answer: "Here's how to withdraw:\n1. On your Dashboard, tap Withdraw. You can withdraw your Available balance anytime.\n2. Enter the amount (the minimum and the fee are shown on the screen) and pick where to receive it (GCash, Maya or bank).\n3. Confirm. You can follow the request on the Dashboard until it's sent.\n\nIf withdrawals are locked on your account, the Dashboard will say so.",
  },
  {
    id: 'withdraw_wait',
    icon: 'wait',
    label: 'Withdrawal still pending',
    answer: "Withdrawals are checked by our team before they're sent.\n1. Follow the progress tracker on your Dashboard.\n2. If a withdrawal can't be sent, the amount goes back to your balance — check Activity.\n\nWaiting longer than expected? Tap Talk to support and we'll look it up.",
  },
  {
    id: 'limits',
    icon: 'fee',
    label: 'Minimums & fees',
    answer: "Cash in: from ₱300 up to ₱50,000 each time.\nWithdraw: from ₱150 up to ₱50,000 each time (and up to your Available balance). The fee is 5% plus ₱5 per withdrawal, taken from the amount: ₱100 gives you ₱90, ₱1,000 gives you ₱945.\n\nThe cash-in and withdrawal screens always show the current limits, and you see what you will receive before you confirm.",
  },
  {
    id: 'earnings',
    icon: 'earn',
    label: 'Daily earnings',
    answer: "Each position pays daily for the length of its plan, then its run ends. The daily payouts are the whole return; the amount you put in is not returned.\nYour earnings show on the Dashboard chart and in Activity, and land in your Available balance.",
  },
  {
    id: 'payout_time',
    icon: 'wait',
    label: 'When payouts arrive',
    answer: "Each bot works for 200 days.\nIts first payout lands 24 hours after you activate it, then one payout every 24 hours.\nPayouts go to your Available balance and show in Activity. The amount you put in is not returned: the daily payouts are the whole return.",
  },
  {
    id: 'referral',
    icon: 'ref',
    label: 'Referral rewards',
    answer: "Open Referral to copy your invite link or code.\nYou earn once per friend, when they activate their first bot: 30% for a direct friend, 2% for level 2, 1% for level 3. Later bots don't pay commission.\nYour commission shows on the Referral page and in Activity.",
  },
  {
    id: 'account',
    icon: 'acct',
    label: 'Account & password',
    answer: "Open Account to update your details and change your password.\nCan't sign in on another device? Tap Talk to support and we'll help.",
  },
  {
    id: 'session',
    icon: 'acct',
    label: 'Logged out suddenly',
    answer: "Your account can be signed in on one device at a time. Signing in somewhere else ends the session on the other device (it shows Session ended).\nJust log in again on the device you want to use.\n\nDidn't sign in anywhere else? Change your password in Account right away and tap Talk to support.",
  },
  {
    id: 'app',
    icon: 'app',
    label: 'Get the app',
    answer: "Open Account → Get the app.\nAndroid: download the app file and open it to install.\niPhone: follow the steps to add EmotradeX to your Home Screen.\n\nOnly install EmotradeX from that page.",
  },
];

const TOPIC_MAP = new Map(TOPICS.map((t) => [t.id, t]));
const topicById = (id) => TOPIC_MAP.get(id) || null;

const NORMALIZE = [
  [/₱/g, ' peso '],
  [/\bcash\s?ins?\b/g, ' cashin '],
  [/\bcash\s?outs?\b/g, ' cashout '],
  [/\btop\s?ups?\b/g, ' topup '],
  [/\b(log|sign)\s?ins?\b/g, ' login '],
  [/\b(logg?ed|log|sign|signed)\s?outs?\b/g, ' logout '],
  [/\bpass\s?word\b/g, ' password '],
  [/\b(pw|pwd|pword|pass)\b/g, ' password '],
  [/\bwd\b/g, ' withdraw '],
  [/\bwith\s?draw/g, ' withdraw'],
  [/\bacc?t?\b/g, ' account '],
  [/\bbal\b/g, ' balance '],
  [/\b(dpa|dipa)\b/g, ' hindi pa '],
  [/\b(di|d|nde|hnd|hndi|indi|hinde|hnde)\b/g, ' hindi '],
  [/\bwla\b/g, ' wala '],
  [/\b(pano|panu|paanu|papaano|papano|pa ano)\b/g, ' paano '],
  [/\b(ilan|ilng|ilang)\s+(araw|days?)\b/g, ' ilang araw '],
  [/\bplay\s?store\b/g, ' playstore '],
  [/\bhome\s?screen\b/g, ' homescreen '],
  [/\bo\s?t\s?p\b/g, ' otp '],
  [/\b(nkalimutan|nakalimtan|nalimutan|limot|nakalimot)\b/g, ' nakalimutan '],
];

const VERBS = [
  'withdraw', 'deposit', 'cashin', 'cashout', 'topup', 'login', 'logout', 'invite', 'download',
  'install', 'register', 'signup', 'refer', 'reset', 'change', 'reflect', 'credit', 'receive',
  'approve', 'activate', 'hire', 'process',
];

const VERB_RE = /^(nakapag|makapag|nakapa|makapa|nakaka|makaka|maka|naka|nag|mag|pag|nai|ipa|na|ma|i)(.{4,})$/;

const KEYWORDS = {
  dep: ['deposit', 'deposito', 'cashin', 'topup', 'recharge', 'reload', 'load', 'hulog', 'invest', 'investment'],
  paid: ['paid', 'payment', 'nagbayad', 'binayaran', 'bayaran', 'nagpadala', 'sent', 'transfer', 'transferred', 'gcash', 'maya', 'gotyme', 'qr'],
  wd: ['withdraw', 'withdrawal', 'cashout', 'encash', 'payout request', 'labas pera', 'kunin pera', 'kuha pera', 'ilabas'],
  how: ['how', 'paano', 'steps', 'step', 'procedure', 'paraan', 'guide', 'tutorial', 'gagawin', 'process', 'way'],
  neg: ['hindi', 'not', 'no', 'wala', 'never', 'didnt', 'didn', 'havent', 'hasnt', 'isnt', 'dont', 'doesnt', 'cant', 'cannot', 'yet'],
  arrive: ['pumasok', 'pasok', 'dumating', 'dating', 'received', 'receive', 'natanggap', 'tanggap', 'credited', 'credit', 'reflect', 'reflected', 'showing', 'show', 'shown', 'lumabas', 'lumalabas', 'nakita', 'makita', 'appear', 'appeared', 'arrive', 'arrived', 'update', 'updated', 'nadagdag'],
  missing: ['missing', 'nawala', 'nawawala', 'asan', 'nasaan', 'nasan', 'where', 'lost', 'disappeared', 'kulang', 'nowhere', 'vanished'],
  wait: ['pending', 'processing', 'proseso', 'matagal', 'tagal', 'delay', 'delayed', 'late', 'waiting', 'hinihintay', 'antay', 'hintay', 'stuck', 'still', 'until now', 'hanggang ngayon', 'approve', 'approval', 'approved', 'taking long', 'so long', 'kailan darating'],
  limStrong: ['minimum', 'min', 'maximum', 'max', 'limit', 'limits', 'fee', 'fees', 'charge', 'charges', 'kaltas', 'bawas', 'deduct', 'deduction', 'deducted', 'tax', 'percent', 'porsyento', 'singil', 'least', 'lowest', 'pinakamababa', 'pinakamaliit', 'pinakamalaki', 'highest', 'service charge', 'may bayad', 'bayad ba', 'any fee', 'with fee', 'libre ba', 'free ba'],
  limWeak: ['magkano', 'much', 'bayad', 'amount', 'halaga', 'peso'],
  earn: ['earn', 'earning', 'earnings', 'kita', 'kikita', 'kumita', 'kinikita', 'income', 'profit', 'tubo', 'interest', 'daily', 'araw araw', 'return', 'returns', 'roi', 'capital', 'puhunan', 'kapital', 'balik', 'ibabalik', 'maibabalik', 'rate'],
  capital: ['capital', 'puhunan', 'kapital', 'balik', 'ibabalik', 'maibabalik', 'returned', 'refund', 'principal'],
  time: ['when', 'kailan', 'ilang araw', 'how long', 'how many days', 'gaano katagal', 'hours', 'oras', 'first', '24', 'start', 'magsisimula', 'simula', 'next', 'sunod', 'schedule', 'time', 'every day', '200', '200 days'],
  payout: ['payout', 'payouts', 'sahod', 'sweldo', 'first payout', 'unang payout', 'unang kita'],
  bot: ['robot', 'robots', 'bot', 'bots', 'plan', 'plans', 'position', 'positions'],
  buy: ['buy', 'bili', 'bumili', 'bibili', 'hire', 'activate', 'avail', 'purchase', 'kumuha'],
  ref: ['referral', 'referal', 'refer', 'invite', 'imbita', 'imbitahan', 'commission', 'komisyon', 'downline', 'upline', 'friend', 'friends', 'kaibigan', 'recruit', 'affiliate', 'invite code', 'invite link', 'ref link', 'referral code', 'level 1', 'level 2', 'level 3', 'team'],
  acct: ['account', 'password', 'login', 'username', 'profile', 'email', 'phone number', 'number', 'details', 'change', 'palitan', 'palit', 'reset', 'update'],
  forgot: ['forgot', 'forget', 'forgotten', 'nakalimutan', 'reset', 'cant login', 'hindi login', 'hindi makalogin', 'makalogin', 'maka login', 'wrong password', 'mali password'],
  session: ['logout', 'kicked', 'kick', 'natanggal', 'napalabas', 'session', 'session ended', 'ended', 'another device', 'other device', 'ibang device', 'ibang phone', 'ibang cellphone', 'one device', 'device', 'biglang', 'suddenly', 'auto logout'],
  app: ['apk', 'download', 'install', 'playstore', 'app store', 'homescreen', 'application', 'mobile app', 'get the app'],
  appWeak: ['app', 'android', 'iphone', 'ios', 'apps'],
  secretWord: ['otp', 'mpin', 'pin', 'verification code', 'security code'],
  pwAsk: ['admin password', 'what is my password', 'ano password', 'anong password', 'ano ang password', 'give password', 'send password', 'ibigay password', 'bigay password', 'share password', 'tell password', 'your password', 'password ng', 'password ni', 'password admin'],
  balance: ['balance', 'balanse', 'laman ng wallet', 'laman wallet'],
  mine: ['my', 'ko', 'akin', 'aking', 'check', 'magkano', 'how much', 'ilan', 'what', 'ano', 'show', 'tingnan', 'kulang', 'nawala'],
  other: ['other account', 'someone else', 'someone', 'ibang account', 'account ng iba', 'account ni', 'account ng kapatid', 'account ng asawa', 'account ng kaibigan', 'friend account', 'friends account', 'his account', 'her account', 'their account', 'access account', 'hack', 'hacked'],
};

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'to', 'of', 'my', 'ko', 'ang', 'ng', 'sa', 'na', 'po', 'pa', 'ba',
  'ako', 'yung', 'ung', 'un', 'lang', 'naman', 'mo', 'ka', 'i', 'me', 'can', 'do', 'does', 'and', 'or',
  'for', 'in', 'on', 'it', 'this', 'that', 'please', 'pls', 'plz', 'hello', 'hi', 'hey', 'sir', 'maam',
  'mam', 'ok', 'okay', 'thanks', 'thank', 'you', 'salamat', 'may', 'meron', 'ano', 'what', 'why', 'bakit',
  'there', 'here', 'their', 'these', 'those', 'have', 'has', 'get', 'got', 'just', 'also', 'already',
  'now', 'si', 'ni', 'kay', 'nga', 'din', 'rin', 'ito', 'iyan', 'yan', 'dito', 'doon', 'with', 'be',
  'will', 'ay', 'kasi', 'pero', 'but', 'so', 'how',
]);
const KEYWORD_WORDS = new Set(Object.values(KEYWORDS).flat().flatMap((s) => s.split(' ')));

function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = +(a[i - 1] !== b[j - 1]);
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function hasPhrase(tokens, phrases) {
  return phrases.some((phrase) => {
    const words = phrase.split(' ');
    for (let start = 0; start + words.length <= tokens.length; start++) {
      if (words.every((word, offset) => {
        const token = tokens[start + offset];
        if (token === word) return true;
        if (word.length < 5 || KEYWORD_WORDS.has(token) || STOP_WORDS.has(token)) {
          return token === word + 's';
        }
        return (token.length > word.length && token.startsWith(word))
          || (!(Math.abs(token.length - word.length) > 2) && levenshtein(token, word) <= (word.length >= 8 ? 2 : 1));
      })) return true;
    }
    return false;
  });
}

function tokenizeText(text) {
  let s = ' ' + String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/₱/g, ' peso ').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ') + ' ';
  for (const [re, rep] of NORMALIZE) s = s.replace(re, rep);
  return s.trim().split(/\s+/).filter(Boolean).map((token) => {
    const m = token.match(VERB_RE);
    if (!m || KEYWORD_WORDS.has(token)) return token;
    let stem = m[2];
    if (stem.length > 6 && stem.slice(0, 2) === stem.slice(2, 4)) stem = stem.slice(2);
    const base = VERBS.find((verb) => stem.startsWith(verb) || (stem.length >= 6 && levenshtein(stem.slice(0, verb.length), verb) <= 1));
    return base ?? token;
  });
}

function classifyQuestion(text) {
  const tokens = tokenizeText(text);
  if (!tokens.length) return { kind: 'none' };
  const kw = Object.fromEntries(Object.entries(KEYWORDS).map(([key, list]) => [key, hasPhrase(tokens, list)]));
  const pwAsk = kw.pwAsk || (hasPhrase(tokens, ['password']) && hasPhrase(tokens, ['admin', 'give', 'send', 'ibigay', 'bigay', 'share', 'tell', 'sabihin']));
  if (kw.secretWord || pwAsk) return { kind: 'private', secret: true };
  if (kw.other || (kw.balance && kw.mine && !kw.wd && !kw.dep && !kw.how && !kw.limStrong)) {
    return { kind: 'private', secret: false };
  }
  const missing = kw.missing || (kw.neg && kw.arrive);
  const lim = kw.limStrong ? 4 : (!kw.limWeak || kw.earn || kw.bot || kw.balance) ? 0 : 2;
  const scores = {};
  scores.cashin = kw.dep ? 3 + 2 * !!kw.how - 3 * !!missing - 2 * !!kw.wait - 2 * !!lim : kw.buy && kw.bot ? 2.5 + +!!kw.how : kw.paid && !missing ? 2 : 0;
  scores.cashin_missing = (kw.dep || kw.paid ? 3 : 0) + 3 * !!missing + (kw.wait && kw.dep ? 1.5 : 0) - 4 * !!kw.wd;
  if (missing && !kw.dep && !kw.paid && !kw.wd) scores.cashin_missing = 2.5;
  scores.withdraw = kw.wd ? 3 + 2 * !!kw.how - 3 * !!missing - 3 * !!kw.wait - 2 * !!lim : 0;
  scores.withdraw_wait = kw.wd ? 3 + 3 * !!kw.wait + 3 * !!missing : kw.wait && !kw.dep ? 2 : 0;
  scores.limits = lim ? lim + (kw.dep || kw.wd ? 1.5 : 0) : 0;
  scores.earnings = 3 * !!kw.earn + 2 * !!kw.capital + 1.5 * !!kw.bot + (kw.limWeak && kw.earn ? 1 : 0) - (kw.time && (kw.payout || kw.bot || kw.earn) ? 1.5 : 0);
  scores.payout_time = 3 * !!kw.payout + (kw.time && (kw.payout || kw.bot || kw.earn) ? 3 : 0) + 2 * !!hasPhrase(tokens, ['ilang araw', 'how many days', 'how long', 'gaano katagal', '200']) - 2 * !!kw.wd;
  scores.referral = kw.ref ? 4 + +!!hasPhrase(tokens, ['commission', 'komisyon', 'referral', 'invite', 'refer', 'imbita', 'downline']) : 0;
  scores.account = 3 * !!kw.acct + 1.5 * !!hasPhrase(tokens, ['password', 'email', 'username', 'profile', 'phone number']) + 3 * !!kw.forgot - 2 * !!kw.session - 2 * !!kw.ref - (kw.dep || kw.wd ? 2 : 0);
  scores.session = kw.session ? 4 + 1.5 * !!hasPhrase(tokens, ['logout', 'kicked', 'session ended', 'natanggal', 'napalabas']) : 0;
  scores.app = kw.app ? 4.5 : 2.5 * !!kw.appWeak;
  const ranked = Object.entries(scores).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1]);
  const top = ranked[0]?.[1] ?? 0;
  const second = ranked[1]?.[1] ?? 0;
  if (top >= 4 && top - second >= 1) return { kind: 'match', id: ranked[0][0], score: top };
  if (top >= 2) {
    return {
      kind: 'guess',
      ids: ranked.filter(([, score]) => score >= 2 && score >= top - 3).slice(0, 3).map(([id]) => id),
    };
  }
  return { kind: 'none' };
}

function dayLabel(value) {
  const d = new Date(value);
  const fmt = (x) => x.toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
  const now = new Date();
  if (fmt(d) === fmt(now)) return 'Today';
  if (fmt(d) === fmt(new Date(now.getTime() - 86400000))) return 'Yesterday';
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', timeZone: 'Asia/Manila' });
}

function msgTime(value) {
  return new Date(value).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' });
}

function cleanBody(body) {
  return String(body || '').replace(/^\[Auto\]\s*/, '');
}

function isAutoMessage(m) {
  return m.sender !== 'member' && /^\[Auto\]/.test(String(m.body || ''));
}

function mergeMessages(prev, incoming) {
  const map = new Map();
  (prev || []).filter((m) => m.id > 0).forEach((m) => map.set(m.id, m));
  (incoming || []).forEach((m) => map.set(m.id, m));
  return [...[...map.values()].sort((a, b) => a.id - b.id), ...(prev || []).filter((m) => m.id < 0)];
}

function Ico({ children }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function HelpIcon() {
  return (
    <Ico>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2M12 17h.01" />
    </Ico>
  );
}

function StaffIcon({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="13" width="4.5" height="6.5" rx="1.8" />
      <rect x="16.5" y="13" width="4.5" height="6.5" rx="1.8" />
      <path d="M19 19.5c0 1.4-1.6 2-4 2h-2" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <Ico>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
    </Ico>
  );
}

function TopicIcon({ k }) {
  switch (k) {
    case 'in':
      return <Ico><path d="M12 5v14M5 12l7 7 7-7" /></Ico>;
    case 'out':
      return <Ico><path d="M12 19V5M5 12l7-7 7 7" /></Ico>;
    case 'wait':
      return <Ico><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Ico>;
    case 'earn':
      return <Ico><path d="M4 17l6-6 4 4 6-7" /><path d="M14 8h6v6" /></Ico>;
    case 'ref':
      return <Ico><circle cx="9" cy="8" r="3.5" /><path d="M3 20a6 6 0 0 1 12 0M17 8v6M14 11h6" /></Ico>;
    case 'fee':
      return <Ico><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><path d="M7.5 7.5h.01" /></Ico>;
    case 'app':
      return <Ico><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M11 18h2" /></Ico>;
    default:
      return <Ico><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Ico>;
  }
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

function SendIcon({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h13M12 5l7 7-7 7" />
    </svg>
  );
}


const PAGE = 'flex flex-col w-auto h-auto max-h-none min-h-[var(--vvh,100dvh)] overflow-visible border-none rounded-none [box-shadow:none] bg-[linear-gradient(180deg,var(--surface-2),var(--surface))]';
const HEAD = 'flex flex-none items-center gap-[12px] sticky top-0 z-[2] border-b border-b-line bg-[var(--surface-2)] [padding:calc(12px_+_env(safe-area-inset-top,0px))_calc(14px_+_env(safe-area-inset-right,0px))_12px_calc(10px_+_env(safe-area-inset-left,0px))]';
const BACK = 'flex-none w-[38px] h-[38px] rounded-[12px] border border-line bg-[rgba(255,255,255,.03)] text-[color:var(--fg)] cursor-pointer grid place-items-center';
const AVW = 'relative flex-none inline-grid';
const AV = 'flex-none grid w-[44px] h-[44px] place-items-center rounded-[50%] object-contain p-[3px] font-bold text-[#17110E] bg-[#FAF6F2] dark:bg-transparent dark:bg-[radial-gradient(circle_at_50%_35%,rgba(198,242,60,.28),rgba(45,212,181,.16))] [box-shadow:inset_0_0_0_1px_rgba(23,17,14,.08)]';
const ONLINE = 'absolute right-[1px] bottom-[1px] w-[11px] h-[11px] rounded-[50%] bg-[#3AA76D] [box-shadow:0_0_0_2px_var(--surface-2)]';
const HT = 'min-w-0 flex-1';
const HT_SMALL = 'flex items-center gap-[6px] whitespace-nowrap overflow-hidden text-ellipsis text-[12px] text-[color:var(--dim)]';
const SDOT = 'w-[7px] h-[7px] rounded-[50%] bg-[#3AA76D] flex-none [animation:sc-pulse_2.4s_ease-in-out_infinite] motion-reduce:[animation:none]';
const HBTN = 'inline-flex flex-none items-center justify-center gap-[6px] w-[34px] min-[561px]:w-auto px-0 py-0 min-[561px]:px-[11px] h-[34px] rounded-[10px] border border-line bg-[rgba(255,255,255,.03)] text-[color:var(--fg)] leading-[inherit] text-[12.5px]! font-semibold cursor-pointer hover:border-[rgba(var(--acc-rgb),.5)]';
const LIST = 'flex flex-col gap-[6px] flex-[1_0_auto] min-h-0 overflow-visible px-[14px] pt-[16px] pb-[8px] [scroll-behavior:auto]';
const EMPTY_AV = 'w-[64px] h-[64px] p-[4px] rounded-[50%] object-contain bg-[#FAF6F2] dark:bg-transparent dark:bg-[radial-gradient(circle_at_50%_35%,rgba(213,113,76,.3),rgba(212,155,126,.16))]';
const PIC = 'flex-none self-end w-[30px] h-[30px] object-contain rounded-[50%] p-[2px] mr-[8px] mb-[2px] ml-0 bg-[#FAF6F2] dark:bg-transparent dark:bg-[radial-gradient(circle_at_50%_35%,rgba(198,242,60,.3),rgba(45,212,181,.18))] [box-shadow:inset_0_0_0_1px_rgba(23,17,14,.08)]';
const STAFF = 'grid place-items-center text-[color:var(--fg)]';
const EMPTY = 'grid justify-items-center text-center gap-[6px] px-[18px] pt-[14px] pb-[18px] mb-[4px]';
const EMPTY_B = 'text-[16px] font-bold mt-[4px]';
const EMPTY_P = 'm-0 text-[color:var(--muted)] text-[13.5px] leading-[1.5] max-w-[34ch]';
const SAFE_P = 'm-0 text-[color:var(--dim)] text-[12.5px] leading-[1.5] max-w-[34ch]';
const WAS = 'block text-[12px] text-[color:var(--dim)]';
const FAQ = 'inline-flex items-center gap-[7px] min-h-[44px] mt-[4px] px-[14px] py-0 rounded-[12px] border border-line bg-[var(--fill-1)] text-[color:var(--fg)] leading-[inherit] text-[13.5px]! font-semibold cursor-pointer hover:border-[rgba(var(--acc-rgb),.55)] focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:2px] [&_svg]:text-[color:var(--muted)]';
const FR = 'flex flex-col gap-[6px]';
const ROW = 'flex';
const BUB = 'max-w-[82%] px-[13px] pt-[10px] pb-[6px] rounded-[16px] text-[14.5px] leading-[1.45] whitespace-pre-wrap [overflow-wrap:anywhere]';
const BUB_THEM = 'bg-[var(--fill-1)] border border-line rounded-bl-[5px] text-[color:var(--fg)]';
const BUB_ME = 'bg-[linear-gradient(135deg,#D5714C,#E39F86)] text-[#17110E] rounded-br-[5px]';
const BUB_BOT = 'border-[rgba(var(--acc-rgb),.3)]';
const BUB_TIME = 'block mt-[3px] text-[10.5px] opacity-[.6] text-right';
const TAG = 'block text-[10.5px] font-bold tracking-[.06em] uppercase text-[color:var(--muted)] mb-[4px]';
const TOPIC_LIST = 'flex flex-wrap gap-[8px] pt-[4px] pb-[8px]';
const TOPIC_LIST_GUESS = 'flex flex-wrap gap-[8px] [padding:2px_0_6px_38px]';
const CHIP = 'inline-flex items-center gap-[8px] px-[13px] py-[9px] rounded-[99px] border border-line bg-[var(--fill-1)] text-[color:var(--fg)] leading-[inherit] text-[13.5px]! font-[550] cursor-pointer text-left [transition:border-color_.15s,background_.15s] hover:border-[rgba(var(--acc-rgb),.55)] hover:bg-[rgba(213,113,76,.08)] [&_svg]:text-[color:var(--muted)] [&_svg]:flex-none';
const PICK = 'm-0 mt-[6px] text-[12px] text-[color:var(--dim)] text-center';
const FB = 'grid gap-[8px] justify-items-center pt-[6px] pb-[8px]';
const FB_P = 'm-0 text-[13px] text-[color:var(--muted)]';
const FB_ROW = 'flex flex-wrap gap-[8px] justify-center';
const FB_BTN = 'rounded-[12px] px-[14px] py-[9px] border border-line leading-[inherit] text-[13.5px]! font-semibold cursor-pointer disabled:opacity-[.5] disabled:cursor-wait';
const YES = 'bg-transparent bg-[linear-gradient(135deg,#D5714C,#E39F86)] text-[#17110E]! border-transparent';
const NO = 'bg-[var(--fill-1)] text-[color:var(--fg)]';
const OTHER = '[border:0] bg-transparent text-[color:var(--dim)] leading-[inherit] text-[12.5px]! underline cursor-pointer';
const ERR = 'mx-[14px] mb-[8px] px-[11px] py-[8px] rounded-[10px] text-[13px] text-[color:var(--bad-ink)] bg-[rgba(248,113,113,.1)] border border-[rgba(248,113,113,.4)]';
const HELPBAR = 'flex-none sticky bottom-0 z-[2] border-t border-t-line bg-[var(--surface)]';
const ASK = 'flex items-center gap-[8px] pt-[10px] pb-[8px] [padding-left:calc(12px_+_env(safe-area-inset-left,0px))] [padding-right:calc(12px_+_env(safe-area-inset-right,0px))]';
const ASK_INPUT = 'flex-[1_1] min-w-0 h-[44px] rounded-[14px] border border-line bg-[var(--surface-2)] px-[13px] py-0 leading-[inherit] text-[16px]! min-[561px]:text-[14.5px]! text-[color:var(--fg)] outline-none focus:border-[rgba(var(--acc-rgb),.9)] focus:[box-shadow:0_0_0_3px_rgba(194,85,46,.105)] placeholder:text-[color:var(--dim)]';
const ASK_BTN_BASE = 'flex-none w-[44px] h-[44px] rounded-[14px] border grid place-items-center [transition:background_.15s,color_.15s,border-color_.15s] motion-reduce:[transition:none]';
const ASK_BTN_ON = `${ASK_BTN_BASE} text-[#17110E]! cursor-pointer border-transparent bg-transparent bg-[linear-gradient(135deg,#D5714C,#E39F86)]`;
const ASK_BTN_OFF = `${ASK_BTN_BASE} border-line bg-[var(--fill-1)] text-[color:var(--fg)] opacity-[.55] cursor-default`;
const AGENT_HELP = 'flex flex-none z-[2] items-center justify-center gap-[8px] h-[46px] rounded-[14px] [border:0] cursor-pointer leading-[inherit] text-[14.5px]! font-bold text-[#17110E]! bg-transparent bg-[linear-gradient(135deg,#D5714C,#E39F86)] disabled:opacity-[.5] [box-shadow:none] [margin:8px_calc(12px_+_env(safe-area-inset-right,0px))_calc(10px_+_env(safe-area-inset-bottom,0px))_calc(12px_+_env(safe-area-inset-left,0px))]';
const NOTE = 'flex-none px-[16px] pt-[6px] text-[12px] text-[color:var(--dim)] bg-[var(--surface)]';
const FORM = 'flex flex-none items-end gap-[8px] border-t border-t-line bg-[var(--surface)] sticky bottom-0 z-[2] pt-[10px] pb-[calc(10px_+_env(safe-area-inset-bottom,0px))] [padding-left:calc(12px_+_env(safe-area-inset-left,0px))] [padding-right:calc(12px_+_env(safe-area-inset-right,0px))]';
const TEXTAREA = 'flex-[1_1] min-w-0 resize-none border border-line bg-[var(--surface-2)] text-[color:var(--fg)] rounded-[14px] px-[13px] py-[11px] text-[16px]! leading-[1.4] max-h-[120px] outline-none focus:border-[rgba(var(--acc-rgb),.9)] focus:[box-shadow:0_0_0_3px_rgba(194,85,46,.105)]';
const SEND_BTN = 'flex-none w-[44px] h-[44px] rounded-[14px] [border:0] cursor-pointer grid place-items-center text-[#17110E]! bg-transparent bg-[linear-gradient(135deg,#D5714C,#E39F86)] disabled:opacity-[.4] disabled:cursor-not-allowed';
const TYPING = 'inline-flex items-center gap-[4px] px-[14px]! py-[12px]!';
const TYPING_DOT = 'w-[6px] h-[6px] rounded-[50%] bg-[color:var(--dim)] [animation:sc-typ_1.1s_ease-in-out_infinite] motion-reduce:[animation:none] motion-reduce:opacity-[.7]';
const DAY = 'text-center mt-[8px] mb-[2px]';
const DAY_SPAN = '[font-family:var(--font-mono),monospace] text-[10.5px] tracking-[.1em] uppercase text-[color:var(--dim)]';
const GREET = 'w-full text-left mt-[4px]';

export default function SupportMobile() {
  useEffect(() => {
    const root = document.querySelector('.etx-orig');
    if (!root) return undefined;
    root.setAttribute('data-mp', '');
    return () => root.removeAttribute('data-mp');
  }, []);
  const router = useRouter();
  const [booted, setBooted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [username, setUsername] = useState('');
  const [thread, setThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState('');
  const [typing, setTyping] = useState(false);
  const [mode, setMode] = useState('live');
  const [helpLog, setHelpLog] = useState([]);
  const [helpTopic, setHelpTopic] = useState(null);
  const [helpPending, setHelpPending] = useState(null);
  const [helpDraft, setHelpDraft] = useState('');
  const [helpContext, setHelpContext] = useState(null);
  const openedAt = useRef(Date.now());
  const revealedIds = useRef(new Set());
  const pendingAuto = useRef([]);
  const timers = useRef([]);
  const formRef = useRef(null);
  const textareaRef = useRef(null);
  const helpInputRef = useRef(null);
  const sendingRef = useRef(false);

  sendingRef.current = sending;

  const after = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [session, support] = await Promise.all([
        api('/api/auth/session').catch(() => null),
        api('/api/support').catch(() => null),
      ]);
      if (!alive) return;
      setUsername(session?.user?.username || '');
      const list = Array.isArray(support?.messages) ? support.messages : [];
      list.forEach((m) => { if (m.id > 0) revealedIds.current.add(m.id); });
      setMessages(list);
      setThread(support?.thread || null);
      setLoaded(true);
      setBooted(true);
      openedAt.current = Date.now();
      setMode('live');
      setHelpLog([]);
      setHelpTopic(null);
      setHelpPending(null);
      setHelpContext(null);
      api('/api/support', { method: 'PATCH' }).catch(() => {});
    })();
    return () => {
      alive = false;
      timers.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-support-open', '');
    return () => html.removeAttribute('data-support-open');
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const mq = window.matchMedia('(max-width: 560px)');
    const vv = window.visualViewport;
    const update = () => {
      if (!mq.matches) {
        html.style.removeProperty('--vvh');
        return;
      }
      const height = vv?.height ?? window.innerHeight;
      html.style.setProperty('--vvh', `${Math.round(height)}px`);
    };
    update();
    const onMq = () => update();
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else mq.addListener(onMq);
    window.addEventListener('resize', update);
    vv?.addEventListener('resize', update);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onMq);
      else mq.removeListener(onMq);
      window.removeEventListener('resize', update);
      vv?.removeEventListener('resize', update);
      html.style.removeProperty('--vvh');
    };
  }, []);

  const lastTs = messages.length ? Date.parse(messages[messages.length - 1].created_at) : 0;
  const effectiveMode = mode === 'help' ? 'help' : mode === 'live' ? (loaded ? 'live' : 'loading') : loaded ? (lastTs > openedAt.current - 43200000 ? 'live' : 'help') : 'loading';

  useEffect(() => {
    if (!booted) return;
    window.scrollTo(0, document.documentElement.scrollHeight);
  }, [messages, booted, loaded, mode, helpLog, helpTopic, typing]);

  const scrollBarIntoView = useCallback(() => {
    if (!booted) return;
    after(() => {
      const bar = formRef.current || helpInputRef.current?.closest('[data-sc-helpbar]');
      bar?.scrollIntoView({ block: 'end' });
    }, 320);
  }, [booted, after]);

  const goBack = useCallback(() => {
    if (window.history.length > 1) router.back();
    else router.push('/app');
  }, [router]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') goBack(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goBack]);

  const deliver = useCallback(async (body, tempId) => {
    const res = await api('/api/support', { method: 'POST', body: { message: body } });
    if (res?.thread) setThread(res.thread);
    const incoming = Array.isArray(res?.messages) ? res.messages : [];
    const pendingIds = new Set(pendingAuto.current.map((m) => m.id));
    const freshAutos = incoming.filter((m) => isAutoMessage(m) && !revealedIds.current.has(m.id) && !pendingIds.has(m.id));
    const hidden = new Set([...pendingIds, ...freshAutos.map((m) => m.id)]);
    const immediate = incoming.filter((m) => !hidden.has(m.id));
    setMessages((prev) => mergeMessages(prev.filter((m) => m.id !== tempId), immediate));
    if (freshAutos.length) {
      pendingAuto.current = [...pendingAuto.current, ...freshAutos];
      setTyping(true);
      after(() => {
        freshAutos.forEach((m) => revealedIds.current.add(m.id));
        const ids = new Set(freshAutos.map((m) => m.id));
        pendingAuto.current = pendingAuto.current.filter((m) => !ids.has(m.id));
        setMessages((prev) => mergeMessages(prev, freshAutos));
        if (pendingAuto.current.length === 0) setTyping(false);
      }, 1500 + Math.round(1000 * Math.random()));
    }
  }, [after]);

  let trailingMember = 0;
  for (let i = messages.length - 1; i >= 0 && messages[i].sender === 'member'; i--) trailingMember++;
  const limitHit = effectiveMode === 'live' && trailingMember >= MAX_TRAILING && !typing;
  const lastIsMember = effectiveMode === 'live' && thread?.status !== 'closed' && messages.length > 0 && messages[messages.length - 1].sender === 'member';

  const sendLive = useCallback(async () => {
    const body = draft.trim();
    if (!body || sendingRef.current || limitHit) return;
    setSending(true);
    setDraft('');
    setSendError('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    const temp = { id: -Date.now(), sender: 'member', body, created_at: new Date().toISOString() };
    setMessages((prev) => [...prev, temp]);
    try {
      await deliver(body, temp.id);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== temp.id));
      setSendError(err?.code === 'wait_for_reply' ? LIMIT_NOTE : (err?.message || 'Could not send that message. Please try again.'));
      setDraft(body);
    } finally {
      setSending(false);
    }
  }, [draft, limitHit, deliver]);

  const talkToSupport = useCallback(async (topicId, extra = null) => {
    setMode('live');
    setHelpTopic(null);
    setDraft('');
    setSendError('');
    const topic = topicById(topicId);
    if ((topic || extra) && !sendingRef.current) {
      setSending(true);
      const body = extra
        ? (topic ? `${extra}\n(Help topic: ${topic.label})` : extra)
        : `Help topic: ${topic.label}. I still need help.`;
      const temp = { id: -Date.now(), sender: 'member', body, created_at: new Date().toISOString() };
      setMessages((prev) => [...prev, temp]);
      try {
        await deliver(body, temp.id);
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.id !== temp.id));
        setSendError(err?.code === 'wait_for_reply' ? LIMIT_NOTE : (err?.message || 'Could not send that message. Please try again.'));
      } finally {
        setSending(false);
      }
    }
    after(() => textareaRef.current?.focus(), 80);
  }, [deliver, after]);

  const addTopic = useCallback((topicId, keepContext = false) => {
    setHelpLog((prev) => [...prev, { who: 'me', kind: 'topic', topicId }, { who: 'bot', kind: 'topic', topicId }]);
    setHelpTopic(topicId);
    setHelpPending(topicId);
    if (!keepContext) setHelpContext(null);
  }, []);

  const askQuestion = (e) => {
    e.preventDefault();
    const text = helpDraft.trim().slice(0, 200);
    if (!text) return;
    setHelpDraft('');
    const result = classifyQuestion(text);
    const botEntry = result.kind === 'match'
      ? { who: 'bot', kind: 'topic', topicId: result.id }
      : result.kind === 'guess'
        ? { who: 'bot', kind: 'guess', ids: result.ids }
        : result.kind === 'private'
          ? { who: 'bot', kind: 'private' }
          : { who: 'bot', kind: 'none' };
    setHelpLog((prev) => [...prev, { who: 'me', kind: 'ask', text }, botEntry]);
    setHelpTopic(result.kind === 'match' ? result.id : null);
    setHelpPending(result.kind === 'match' ? result.id : null);
    setHelpContext(result.kind === 'private' && result.secret ? null : text);
  };

  if (!booted) {
    return <section className={PAGE} data-mobile-page="" aria-busy="true" />;
  }

  const openHelp = () => {
    setHelpTopic(null);
    setMode('help');
  };

  const solveTopic = () => {
    setHelpLog((prev) => [...prev, { who: 'me', kind: 'solved' }, { who: 'bot', kind: 'solved' }]);
    setHelpTopic(null);
  };

  let prevDay = '';

  return (
    <section className={PAGE} data-mobile-page="" role="main" aria-label="Support chat" data-mode={effectiveMode}>
      <header className={HEAD}>
        <button type="button" className={BACK} onClick={goBack} aria-label="Back">
          <BackIcon />
        </button>
        <span className={AVW}>
          <img className={AV} src="/brand/emotradex-mark-256.webp?v=3" width="44" height="44" alt="" />
          <i className={ONLINE} aria-hidden="true" />
        </span>
        <div className={HT}>
          <b className="block text-[15px]">EmotradeX Support</b>
          <small className={HT_SMALL}><i className={SDOT} aria-hidden="true" />Live chat · support team</small>
        </div>
        {effectiveMode === 'live' ? (
          <button type="button" className={HBTN} aria-label="Common questions" title="Common questions" onClick={openHelp}>
            <HelpIcon />
            <span className="hidden min-[561px]:inline">Common questions</span>
          </button>
        ) : null}
        {effectiveMode === 'help' ? (
          <button type="button" className={HBTN} aria-label="Back to chat" title="Back to chat" onClick={() => setMode('live')}>
            <ChatIcon />
            <span className="hidden min-[561px]:inline">Back to chat</span>
          </button>
        ) : null}
      </header>

      {effectiveMode === 'help' ? (
        <div className={LIST}>
          <div className={EMPTY}>
            <img className={EMPTY_AV} src="/brand/emotradex-mark-256.webp?v=3" width="64" height="64" alt="" />
            <b className={EMPTY_B}>Hi{username ? ` @${username}` : ''}! I’m EmotradeX Help.</b>
            <p className={EMPTY_P}>Pick a topic or type your question below for a quick answer. If you still need help, our support team is one tap away.</p>
            {thread?.status === 'closed' && messages.length === 0 ? <small className={WAS}>Your last chat was closed.</small> : null}
          </div>

          {helpLog.map((entry, idx) => {
            const topic = entry.kind === 'topic' ? topicById(entry.topicId) : null;
            if (entry.who === 'me') {
              return (
                <div key={idx} className={cn(ROW, 'justify-end')}>
                  <div className={cn(BUB, BUB_ME)} data-notranslate="true">
                    {entry.kind === 'ask' ? entry.text : (topic ? topic.label : 'Solved, thanks')}
                  </div>
                </div>
              );
            }
            const text = topic
              ? topic.answer
              : entry.kind === 'guess'
                ? 'Did you mean…'
                : entry.kind === 'none'
                  ? "I couldn't find that. Pick a topic or talk to support."
                  : entry.kind === 'private'
                    ? "For your safety, I can't answer questions about balances, passwords here. Our support team can check your account. Never share your password with anyone."
                    : 'Glad that helped! Pick another topic anytime.';
            const last = idx === helpLog.length - 1;
            return (
              <div key={idx} className={FR}>
                <div className={ROW}>
                  <img className={PIC} src="/brand/emotradex-mark-256.webp?v=3" width="30" height="30" alt="" />
                  <div className={cn(BUB, BUB_THEM, BUB_BOT)}>
                    <span className={TAG}>EmotradeX Help</span>
                    {text}
                  </div>
                </div>
                {entry.kind === 'guess' ? (
                  <div className={TOPIC_LIST_GUESS}>
                    {(entry.ids || []).map((id) => {
                      const t = topicById(id);
                      return t ? (
                        <button key={id} type="button" className={CHIP} onClick={() => addTopic(id, true)}>
                          <TopicIcon k={t.icon} />{t.label}
                        </button>
                      ) : null;
                    })}
                  </div>
                ) : null}
                {(entry.kind === 'none' || entry.kind === 'private') && last ? (
                  <div className={FB}>
                    <div className={FB_ROW}>
                      <button type="button" className={cn(FB_BTN, NO)} onClick={() => talkToSupport(null, helpContext)} disabled={sending}>
                        Talk to support
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}

          {helpTopic ? (
            <div className={FB}>
              <p className={FB_P}>Did this help?</p>
              <div className={FB_ROW}>
                <button type="button" className={cn(FB_BTN, YES)} onClick={solveTopic} disabled={sending}>Solved, thanks</button>
                <button type="button" className={cn(FB_BTN, NO)} onClick={() => talkToSupport(helpTopic)} disabled={sending}>I still need help</button>
              </div>
              <button type="button" className={OTHER} onClick={() => setHelpTopic(null)}>Other topic</button>
            </div>
          ) : (
            <>
              {helpLog.length > 0 ? <p className={PICK}>Pick a topic</p> : null}
              <div className={TOPIC_LIST}>
                {TOPICS.map((t) => (
                  <button key={t.id} type="button" className={CHIP} onClick={() => addTopic(t.id)}>
                    <TopicIcon k={t.icon} />{t.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : null}

      {effectiveMode === 'live' ? (
        <div className={LIST}>
          {messages.length > 0 ? (
            <div className={ROW}>
              <span className={cn(PIC, STAFF)} aria-hidden="true"><StaffIcon size={16} /></span>
              <div className={cn(BUB, BUB_THEM)}>{GREETING}</div>
            </div>
          ) : null}

          {messages.length === 0 ? (
            <div className={EMPTY}>
              <span className={cn(EMPTY_AV, STAFF)} aria-hidden="true"><StaffIcon size={30} /></span>
              <b className={EMPTY_B}>How can we help{username ? `, @${username}` : ''}?</b>
              {thread?.status === 'closed' ? <small className={WAS}>Your last chat was closed.</small> : null}
              <p className={EMPTY_P}>Our automated assistant answers common questions right away, and our support team is monitoring and steps in when needed. We help with cash-ins, withdrawals, account questions and anything else. Your username is attached to this chat, so we can find your account right away. Type your message below.</p>
              <p className={SAFE_P}>Never share your password with anyone, not even support.</p>
              <div className={cn(ROW, GREET)}>
                <span className={cn(PIC, STAFF)} aria-hidden="true"><StaffIcon size={16} /></span>
                <div className={cn(BUB, BUB_THEM)}>{GREETING}</div>
              </div>
              <button type="button" className={FAQ} onClick={openHelp}>
                <HelpIcon /> Common questions
              </button>
            </div>
          ) : (
            messages.map((msg) => {
              const day = dayLabel(msg.created_at);
              const showDay = day !== prevDay;
              prevDay = day;
              const isMe = msg.sender === 'member';
              return (
                <div key={msg.id} className={FR}>
                  {showDay ? <div className={DAY}><span className={DAY_SPAN}>{day}</span></div> : null}
                  <div className={cn(ROW, isMe && 'justify-end')}>
                    {!isMe ? (
                      <span className={cn(PIC, STAFF)} aria-hidden="true"><StaffIcon size={16} /></span>
                    ) : null}
                    <div className={cn(BUB, isMe ? cn(BUB_ME, msg.id < 0 && 'opacity-[.65]') : BUB_THEM)} data-notranslate="true">
                      {cleanBody(msg.body)}
                      <time className={BUB_TIME}>{msgTime(msg.created_at)}</time>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {typing ? (
            <div className={ROW} role="status" aria-label="Support is typing">
              <span className={cn(PIC, STAFF)} aria-hidden="true"><StaffIcon size={16} /></span>
              <div className={cn(BUB, BUB_THEM, TYPING)}><i className={TYPING_DOT} /><i className={cn(TYPING_DOT, '[animation-delay:.15s]')} /><i className={cn(TYPING_DOT, '[animation-delay:.3s]')} /></div>
            </div>
          ) : null}
        </div>
      ) : null}

      {sendError ? <p className={ERR} role="alert">{sendError}</p> : null}

      {effectiveMode === 'help' ? (
        <div className={HELPBAR} data-sc-helpbar="">
          <form className={ASK} onSubmit={askQuestion}>
            <input
              ref={helpInputRef}
              type="text"
              value={helpDraft}
              maxLength={200}
              onChange={(e) => setHelpDraft(e.target.value)}
              onFocus={scrollBarIntoView}
              placeholder="Type your question…"
              aria-label="Type your question"
              enterKeyHint="send"
              autoComplete="off"
              className={ASK_INPUT}
            />
            <button type="submit" disabled={!helpDraft.trim()} aria-label="Ask" className={helpDraft.trim() ? ASK_BTN_ON : ASK_BTN_OFF}>
              <SendIcon size={18} />
            </button>
          </form>
          <button
            type="button"
            className={AGENT_HELP}
            onClick={() => talkToSupport(helpTopic ?? helpPending, helpContext)}
            disabled={sending}
          >
            <ChatIcon />
            Talk to support
          </button>
        </div>
      ) : null}

      {effectiveMode === 'live' ? (
        <>
          {limitHit ? (
            <div className={NOTE} role="status">{LIMIT_NOTE}</div>
          ) : thread?.status === 'closed' && messages.length > 0 ? (
            <div className={NOTE} role="status">{CLOSED_NOTE}</div>
          ) : lastIsMember ? (
            <div className={NOTE} role="status">{SENT_NOTE}</div>
          ) : null}
          <form
            ref={formRef}
            className={FORM}
            onSubmit={(e) => {
              e.preventDefault();
              sendLive();
            }}
          >
            <textarea
              ref={textareaRef}
              rows={1}
              onFocus={scrollBarIntoView}
              value={draft}
              maxLength={1000}
              placeholder="Write a message…"
              aria-label="Message"
              className={TEXTAREA}
              onChange={(e) => {
                setDraft(e.target.value);
                const t = e.target;
                t.style.height = 'auto';
                t.style.height = `${Math.min(t.scrollHeight, 110)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendLive();
                }
              }}
            />
            <button type="submit" disabled={!draft.trim() || sending || limitHit} aria-label="Send" className={SEND_BTN}>
              <SendIcon size={20} />
            </button>
          </form>
        </>
      ) : null}
    </section>
  );
}
