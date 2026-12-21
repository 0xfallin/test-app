export function peso(n, opts = {}) {
  const v = Number(n) || 0;
  const decimals = opts.decimals ?? 2;
  return '₱' + v.toLocaleString('en-PH', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function compactPeso(n) {
  const v = Number(n) || 0;
  return '₱' + v.toLocaleString('en-PH', { maximumFractionDigits: 0 });
}

export function fmtDate(iso, opts = {}) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric', year: opts.year === false ? undefined : 'numeric', timeZone: 'Asia/Manila',
  });
}

export function fmtDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-PH', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila',
  });
}

export function fmtTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Manila' });
}

export function timeAgo(iso) {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const s = Math.max(1, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return fmtDate(iso);
}

export function countdown(target) {
  const diff = new Date(target).getTime() - Date.now();
  if (diff <= 0) return 'any moment';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function nicePhone(username) {
  const s = String(username || '');
  if (/^9\d{9}$/.test(s)) return `+63 ${s.slice(0, 3)} ${s.slice(3, 6)} ${s.slice(6)}`;
  return s;
}

export function maskAccount(no) {
  const s = String(no || '');
  if (s.length <= 4) return s;
  return '•••• ' + s.slice(-4);
}

export const TX_META = {
  deposit: { label: 'Top-up', icon: '↓', tone: 'sky' },
  purchase: { label: 'Robot purchase', icon: '🤖', tone: 'violet' },
  earning: { label: 'Robot output', icon: '⚡', tone: 'mint' },
  capital_return: { label: 'Capital back', icon: '↩', tone: 'slate' },
  withdrawal: { label: 'Withdrawal', icon: '↑', tone: 'rose' },
  withdrawal_return: { label: 'Withdrawal returned', icon: '↩', tone: 'mint' },
  referral_commission: { label: 'Team commission', icon: '👥', tone: 'gold' },
  team_goal: { label: 'Team goal reward', icon: '🏆', tone: 'gold' },
  welcome_bonus: { label: 'Welcome bonus', icon: '🎁', tone: 'pink' },
  checkin: { label: 'Daily check-in', icon: '📅', tone: 'mint' },
  capsule: { label: 'Lucky capsule', icon: '🎰', tone: 'pink' },
  gift_code: { label: 'Gift code', icon: '🎟', tone: 'sky' },
  adjust: { label: 'Adjustment', icon: '✎', tone: 'slate' },
};

export const ACTIVITY_CATS = [
  { id: 'all', label: 'All' },
  { id: 'topup', label: 'Top-ups', kinds: ['deposit'] },
  { id: 'withdraw', label: 'Withdrawals', kinds: ['withdrawal', 'withdrawal_return'] },
  { id: 'purchase', label: 'Purchases', kinds: ['purchase'] },
  { id: 'output', label: 'Output', kinds: ['earning', 'capital_return'] },
  { id: 'commission', label: 'Commissions', kinds: ['referral_commission', 'team_goal'] },
  { id: 'perks', label: 'Perks', kinds: ['welcome_bonus', 'checkin', 'capsule', 'gift_code', 'adjust'] },
];

export const WITHDRAW_STATUS = {
  pending: { label: 'Pending', tone: 'warn' },
  processing: { label: 'Processing', tone: 'sky' },
  paid: { label: 'Paid', tone: 'ok' },
  rejected: { label: 'Declined', tone: 'bad' },
  failed: { label: 'Failed', tone: 'bad' },
};

export function statusMeta(status) {
  return WITHDRAW_STATUS[status] || { label: status, tone: 'slate' };
}

export function sanitizeUser(u) {
  if (!u) return null;
  return {
    id: Number(u.id),
    username: u.username,
    role: u.role,
    full_name: u.full_name || '',
    email: u.email || '',
    email_verified: !!u.email_verified,
    referral_code: u.referral_code,
    referred_by: u.referred_by ? Number(u.referred_by) : null,
    balance: Number(u.balance || 0),
    welcome_bonus_status: u.welcome_bonus_status,
    must_change_password: !!u.must_change_password,
    withdraw_locked: !!u.withdraw_locked,
    lock_reason: u.lock_reason || '',
    is_demo: !!u.is_demo,
    avatar_key: u.avatar_key || 'nova',
    language: 'en',
    theme: u.theme || 'light',
    created_at: u.created_at,
  };
}
