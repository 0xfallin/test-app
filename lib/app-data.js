import { query, one } from './db.js';
import { dailyPayout, round2 } from './catalog.js';
import { sanitizeUser, peso } from './format.js';
import {
  settleUser, getSettings, positionView, ratesForPosition, weeklyEarnings, checkinStatus, capsuleStatus, sanitizeLedgerRow, referralStats, manilaDay, DAY_MS,
} from './finance.js';

export function publicSettings(s) {
  return {
    min_deposit: Number(s.min_deposit),
    max_deposit: Number(s.max_deposit),
    min_withdraw: Number(s.min_withdraw),
    max_withdraw: Number(s.max_withdraw),
    withdraw_fee_pct: Number(s.withdraw_fee_pct || 0),
    withdraw_fee_flat: Number(s.withdraw_fee_flat || 0),
    referral_pct_l1: Number(s.referral_pct_l1 || 0),
    referral_pct_l2: Number(s.referral_pct_l2 || 0),
    referral_pct_l3: Number(s.referral_pct_l3 || 0),
    welcome_bonus: Number(s.welcome_bonus || 0),
    payout_maintenance: !!s.payout_maintenance,
    withdraw_locked_all: !!s.withdraw_locked_all,
    support_auto: !!s.support_auto,
    announcement: s.announcement || { enabled: false, text: '' },
    checkin_rewards: s.checkin_rewards || [],
    capsule_prizes: s.capsule_prizes || [],
    team_goals: s.team_goals || { enabled: false, tiers: [] },
  };
}

export async function freshUser(userId) {
  return await one('SELECT * FROM users WHERE id = $1', [userId]);
}

export async function listPlans() {
  const rows = await query('SELECT * FROM plans WHERE active = TRUE ORDER BY sort ASC, level ASC');
  return rows.map((p) => {
    const min = Number(p.min_amount);
    const days = Number(p.days);
    const totalPct = Number(p.total_pct);
    return {
      id: p.id, kind: p.kind, name: p.name, tier: p.tier, level: Number(p.level),
      days, total_pct: totalPct, min_amount: min, max_amount: Number(p.max_amount),
      sort: Number(p.sort), tagline: p.tagline, blurb: p.blurb, color_a: p.color_a, color_b: p.color_b,
      daily_min: dailyPayout(min, totalPct, days),
      daily_per_1k: dailyPayout(1000, totalPct, days),
      total_min: round2(min * totalPct / 100),
      monthly_pct: round2(totalPct / days * 30),
    };
  });
}

export async function listPositions(userId) {
  const rows = await query(
    `SELECT p.*, COALESCE((SELECT SUM(e.amount) FROM earnings e WHERE e.position_id = p.id), 0)::numeric AS earned_so_far
     FROM positions p WHERE p.user_id = $1 ORDER BY (p.is_complete) ASC, p.id DESC`,
    [userId]
  );
  return rows.map((p) => positionView(p));
}

export async function getPosition(userId, id, { offset = 0, limit = 20 } = {}) {
  const row = await one(
    `SELECT p.*, COALESCE((SELECT SUM(e.amount) FROM earnings e WHERE e.position_id = p.id), 0)::numeric AS earned_so_far
     FROM positions p WHERE p.user_id = $1 AND p.id = $2`,
    [userId, id]
  );
  if (!row) return null;
  const view = positionView(row);
  const safeOffset = Math.max(0, Number(offset) || 0);
  const safeLimit = Math.max(1, Math.min(50, Number(limit) || 20));
  const [earnings, countRow] = await Promise.all([
    query(
      `SELECT id, day, amount, created_at FROM earnings
       WHERE position_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2 OFFSET $3`,
      [id, safeLimit, safeOffset]
    ),
    one('SELECT COUNT(*)::int AS n FROM earnings WHERE position_id = $1', [id]),
  ]);
  const rates = ratesForPosition(row);
  return {
    ...view,
    rates,
    earnings: earnings.map((e) => ({ id: Number(e.id), day: Number(e.day), amount: Number(e.amount), created_at: e.created_at })),
    count: Number(countRow?.n || 0),
  };
}

export async function recentActivity(userId, limit = 8) {
  const rows = await query('SELECT * FROM ledger WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2', [userId, limit]);
  return Promise.all(rows.map(sanitizeLedgerRow));
}

export async function homeSnapshot(user) {
  await settleUser(user.id);
  const now = Date.now();
  const [settings, fresh, positions, weekly, tx, unread, checkin, capsule, team, planRows] = await Promise.all([
    getSettings(),
    freshUser(user.id),
    listPositions(user.id),
    weeklyEarnings(user.id, 7),
    recentActivity(user.id, 5),
    one('SELECT COUNT(*)::int AS n FROM notifications WHERE user_id = $1 AND read_at IS NULL', [user.id]),
    checkinStatus(user.id),
    capsuleStatus(user.id),
    referralStats(user.id).catch(() => null),
    query('SELECT * FROM plans WHERE active = TRUE ORDER BY min_amount ASC, sort ASC LIMIT 1'),
  ]);
  const active = positions.filter((p) => !p.is_complete && !p.closed_at);
  const completed = positions.filter((p) => p.is_complete || p.closed_at);
  const todayBucket = weekly[weekly.length - 1] || { total: 0, parts: { bots: 0, team: 0, perks: 0 } };
  const todayMix = {
    robots: round2(Math.max(0, todayBucket.parts?.bots || 0)),
    team: round2(Math.max(0, todayBucket.parts?.team || 0)),
    perks: round2(Math.max(0, todayBucket.parts?.perks || 0)),
  };
  todayMix.total = round2(todayMix.robots + todayMix.team + todayMix.perks);
  const dailyOutput = round2(active.reduce((s, p) => s + p.daily_amount, 0));
  const totalInvested = round2(positions.reduce((s, p) => s + p.principal, 0));
  const totalEarned = round2(positions.reduce((s, p) => s + p.earned_so_far, 0));
  const [earnedRow] = await query(
    `SELECT (
       COALESCE((SELECT SUM(amount) FROM earnings WHERE user_id = $1), 0) +
       COALESCE((SELECT SUM(amount) FROM ledger WHERE user_id = $1 AND kind = 'referral_commission'), 0)
     )::numeric AS total`,
    [user.id]
  );
  const weekTotal = round2(weekly.reduce((s, d) => s + d.total, 0));
  const userOut = sanitizeUser(fresh);
  const balance = Number(fresh.balance || 0);

  const members = team?.members || [];
  const todayKey = manilaDay();
  const sortedMembers = members.slice().sort((a, b) => new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime());
  const joinedToday = members.filter((m) => manilaDay(new Date(m.joined_at)) === todayKey && new Date(m.joined_at).getTime() <= now).length;
  const teamCount = team?.counts?.total ?? members.length;
  const directCount = team?.counts?.l1 ?? 0;
  const teamVolume = round2(Number(team?.team_volume || 0));
  const pcts = (team?.pcts || [settings.referral_pct_l1, settings.referral_pct_l2, settings.referral_pct_l3]).map(Number);

  const goalsCfg = settings.team_goals || {};
  const rawTiers = goalsCfg.enabled ? (team?.goals?.tiers || []) : [];
  const tiers = rawTiers.map((t) => {
    const claimed = !!t.claimed;
    const ready = !claimed && teamVolume >= Number(t.target);
    return {
      tier: Number(t.tier), target: Number(t.target), reward: Number(t.reward),
      claimed, ready, can_claim: ready,
    };
  });
  const readyTiers = tiers.filter((t) => t.ready);
  const goals = goalsCfg.enabled && tiers.length ? {
    enabled: true,
    activations: teamVolume,
    can_claim: readyTiers.length > 0,
    ready_count: readyTiers.length,
    ready_reward: round2(readyTiers.reduce((s, t) => s + Number(t.reward || 0), 0)),
    tiers,
  } : null;

  const cheapest = planRows[0] ? listPlansRow(planRows[0]) : null;
  const threshold = cheapest
    ? Math.max(cheapest.min_amount, Number(settings.min_deposit || 0), Number(settings.min_reinvest || 0))
    : Math.max(Number(settings.min_deposit || 0), 0);
  const reward = {
    threshold: round2(threshold),
    min_amount: cheapest?.min_amount ?? threshold,
    kind: cheapest?.kind || 'sprout',
    name: cheapest?.name || 'Sprout',
    level: cheapest?.level || 1,
    has_any: positions.length > 0,
    balance,
  };

  const nextPayouts = active.map((p) => {
    const N = Math.max(1, Number(p.plan_days || 200));
    const paid = Math.max(0, Number(p.earning_day || 0));
    const extraWait = Number(p.extra_wait_days || 0);
    const activeMs = new Date(p.active_at).getTime();
    const waitUntil = activeMs + (1 + extraWait) * DAY_MS;
    const state = now < waitUntil ? 'wait' : 'work';
    const dayIdx = Math.min(paid, Math.max(0, N - 1));
    const due = state === 'wait' ? waitUntil : activeMs + (dayIdx + 1 + extraWait) * DAY_MS;
    const rate = Number(p.rates?.[state === 'wait' ? 0 : dayIdx] ?? (Number(p.total_pct) / N));
    const amount = round2((Number(p.principal) * rate) / 100);
    return {
      id: p.id,
      kind: p.kind,
      amount,
      amount_label: peso(amount),
      left: Math.max(0, due - now),
      day: paid,
      days: N,
      state,
      due,
    };
  }).sort((a, b) => a.due - b.due);

  const teamOut = {
    joined_today: joinedToday,
    direct: directCount,
    team: teamCount,
    total: teamCount,
    l1: directCount,
    l2: team?.counts?.l2 ?? 0,
    l3: team?.counts?.l3 ?? 0,
    faces: sortedMembers.slice(0, 3).map((m) => m.username),
    pcts,
    activations: teamVolume,
    members: sortedMembers.slice(0, 12).map((m) => ({
      username: m.username, full_name: m.full_name, avatar_key: m.avatar_key,
      joined_at: m.joined_at, level: m.level,
    })),
  };

  return {
    user: userOut,
    settings: publicSettings(settings),
    stats: {
      balance,
      active_count: active.length,
      completed_count: completed.length,
      daily_output: dailyOutput,
      total_invested: totalInvested,
      total_earned: round2(Number(earnedRow.total)),
      lifetime_robot_earnings: totalEarned,
      team_count: teamCount,
      team_l1: directCount,
      team_volume: Number(team?.team_volume || 0),
      unread_notifications: Number(unread?.n || 0),
      week_total: weekTotal,
    },
    today_mix: todayMix,
    positions,
    active_positions: active,
    next_payouts: nextPayouts,
    next_payout: nextPayouts[0] || null,
    reward,
    team_stats: teamOut,
    goals,
    weekly,
    transactions: tx,
    checkin: { claimed: checkin.claimed, streak: checkin.streak, next_reward: checkin.next_reward, rewards: checkin.rewards, today: checkin.today },
    capsule: { spun: capsule.spun, today_prize: capsule.today_prize, today_label: capsule.today_label, spins: capsule.spun ? 0 : 1 },
  };
}

function listPlansRow(p) {
  const min = Number(p.min_amount);
  const days = Number(p.days || 200);
  const totalPct = Number(p.total_pct);
  return {
    id: p.id, kind: p.kind, name: p.name, level: Number(p.level || 1),
    min_amount: min, max_amount: Number(p.max_amount || 0), days, total_pct: totalPct,
    daily_min: dailyPayout(min, totalPct, days),
  };
}
