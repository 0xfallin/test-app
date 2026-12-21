import { query, one } from '../../../../lib/db.js';
import { handle, json, requireAdmin } from '../../../../lib/http.js';
import { getSettings, settleAllUsers } from '../../../../lib/finance.js';
import { listPlans } from '../../../../lib/app-data.js';
import { sanitizeUser } from '../../../../lib/format.js';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  return handle(async () => {
    const { user, res } = await requireAdmin();
    if (res) return res;
    try { await settleAllUsers(); } catch {}
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('q') || '').trim().toLowerCase();

    const [
      counts, cash, today, members, deposits, withdrawals, giftCodes, settings, plans,
      threads, messages, auditRows, positionsAgg, seriesRows,
    ] = await Promise.all([
      query(`SELECT
        (SELECT COUNT(*)::int FROM users) AS total_users,
        (SELECT COUNT(*)::int FROM users WHERE role = 'member') AS members,
        (SELECT COUNT(*)::int FROM users WHERE created_at >= date_trunc('day', NOW())) AS new_today,
        (SELECT COALESCE(SUM(balance),0)::numeric FROM users) AS total_balance,
        (SELECT COUNT(*)::int FROM positions WHERE is_complete = FALSE) AS active_positions,
        (SELECT COALESCE(SUM(principal),0)::numeric FROM positions) AS total_invested,
        (SELECT COALESCE(SUM(amount),0)::numeric FROM earnings) AS total_earnings,
        (SELECT COUNT(*)::int FROM withdrawals WHERE status IN ('pending','processing')) AS pending_withdrawals,
        (SELECT COUNT(*)::int FROM deposits WHERE status = 'pending') AS pending_deposits`),
      query(`SELECT
        (SELECT COALESCE(SUM(paid_amount),0)::numeric FROM deposits WHERE status = 'credited') AS total_deposits,
        (SELECT COALESCE(SUM(amount),0)::numeric FROM withdrawals WHERE status = 'paid') AS total_withdrawn,
        (SELECT COALESCE(SUM(net),0)::numeric FROM withdrawals WHERE status = 'paid') AS total_withdrawn_net`),
      query(`SELECT
        (SELECT COALESCE(SUM(paid_amount),0)::numeric FROM deposits WHERE status = 'credited' AND settled_at >= date_trunc('day', NOW())) AS today_deposits,
        (SELECT COALESCE(SUM(amount),0)::numeric FROM withdrawals WHERE status = 'paid' AND settled_at >= date_trunc('day', NOW())) AS today_withdrawals,
        (SELECT COUNT(*)::int FROM positions WHERE created_at >= date_trunc('day', NOW())) AS today_hires`),
      query(`SELECT u.*,
          (SELECT COUNT(*)::int FROM positions p WHERE p.user_id = u.id AND p.is_complete = FALSE) AS active_positions,
          (SELECT COALESCE(SUM(p.principal),0)::numeric FROM positions p WHERE p.user_id = u.id) AS total_invested,
          (SELECT COALESCE(SUM(e.amount),0)::numeric FROM earnings e WHERE e.user_id = u.id) AS total_earned,
          (SELECT COUNT(*)::int FROM users r WHERE r.referred_by = u.id) AS referrals,
          ref.username AS referred_by_username
        FROM users u LEFT JOIN users ref ON ref.id = u.referred_by
        ORDER BY u.id ASC`),
      query(`SELECT d.*, u.username, u.full_name, p.kind AS robot_kind
        FROM deposits d JOIN users u ON u.id = d.user_id LEFT JOIN positions p ON p.id = d.position_id
        ORDER BY d.created_at DESC, d.id DESC LIMIT 500`),
      query(`SELECT w.*, u.username, u.full_name
        FROM withdrawals w JOIN users u ON u.id = w.user_id
        ORDER BY (w.status IN ('pending','processing')) DESC, w.created_at DESC, w.id DESC LIMIT 500`),
      query(`SELECT g.* FROM gift_codes g ORDER BY g.created_at DESC, g.id DESC`),
      getSettings(),
      listPlans(),
      query(`SELECT t.*, u.username, u.full_name FROM support_threads t JOIN users u ON u.id = t.user_id ORDER BY t.last_message_at DESC`),
      query(`SELECT m.* FROM support_messages m ORDER BY m.created_at ASC, m.id ASC`),
      query('SELECT * FROM audit_log ORDER BY created_at DESC, id DESC LIMIT 200'),
      query('SELECT COUNT(*)::int AS n FROM positions'),
      query(`SELECT to_char(day, 'YYYY-MM-DD') AS day,
          COALESCE((SELECT SUM(paid_amount) FROM deposits d WHERE d.status = 'credited' AND d.settled_at >= day AND d.settled_at < day + INTERVAL '1 day'),0)::numeric AS deposits,
          COALESCE((SELECT SUM(amount) FROM withdrawals w WHERE w.status = 'paid' AND w.settled_at >= day AND w.settled_at < day + INTERVAL '1 day'),0)::numeric AS withdrawals
        FROM generate_series(date_trunc('day', NOW()) - INTERVAL '13 days', date_trunc('day', NOW()), INTERVAL '1 day') AS day ORDER BY day ASC`),
    ]);

    const c = counts[0] || {};
    const ca = cash[0] || {};
    const td = today[0] || {};
    const msgByThread = new Map();
    for (const m of messages) {
      const key = Number(m.thread_id);
      if (!msgByThread.has(key)) msgByThread.set(key, []);
      msgByThread.get(key).push({ id: Number(m.id), sender: m.sender, body: m.body, created_at: m.created_at });
    }

    const memberRows = members.map((u) => ({
      ...sanitizeUser(u),
      active_positions: Number(u.active_positions || 0),
      total_invested: Number(u.total_invested || 0),
      total_earned: Number(u.total_earned || 0),
      referrals: Number(u.referrals || 0),
      referred_by_username: u.referred_by_username || null,
      created_at: u.created_at,
    })).filter((u) => {
      if (!search) return true;
      return `${u.username} ${u.full_name || ''} ${u.email || ''} ${u.referral_code}`.toLowerCase().includes(search);
    });

    const out = {
      me: sanitizeUser(user),
      overview: {
        total_users: Number(c.total_users || 0),
        members: Number(c.members || 0),
        new_today: Number(c.new_today || 0),
        total_balance: Number(c.total_balance || 0),
        total_deposits: Number(ca.total_deposits || 0),
        total_withdrawn: Number(ca.total_withdrawn || 0),
        total_withdrawn_net: Number(ca.total_withdrawn_net || 0),
        pending_withdrawals: Number(c.pending_withdrawals || 0),
        pending_deposits: Number(c.pending_deposits || 0),
        active_positions: Number(c.active_positions || 0),
        total_positions: Number(positionsAgg[0]?.n || 0),
        total_invested: Number(c.total_invested || 0),
        total_earnings: Number(c.total_earnings || 0),
        today_deposits: Number(td.today_deposits || 0),
        today_withdrawals: Number(td.today_withdrawals || 0),
        today_hires: Number(td.today_hires || 0),
        support_open: threads.filter((t) => t.status === 'open').length,
        support_unread: threads.reduce((s, t) => s + Number(t.admin_unread || 0), 0),
      },
      series: seriesRows.map((r) => ({ day: r.day, deposits: Number(r.deposits), withdrawals: Number(r.withdrawals) })),
      members: memberRows,
      deposits: deposits.map((d) => ({
        id: Number(d.id), order_id: d.order_id, user_id: Number(d.user_id), username: d.username, full_name: d.full_name,
        amount: Number(d.amount), paid_amount: d.paid_amount == null ? null : Number(d.paid_amount), channel: d.channel,
        plan_id: d.plan_id, robot_kind: d.robot_kind || null, is_topup: !!d.is_topup, status: d.status,
        processor_message: d.processor_message, position_id: d.position_id ? Number(d.position_id) : null,
        created_at: d.created_at, settled_at: d.settled_at,
      })),
      withdrawals: withdrawals.map((w) => ({
        id: Number(w.id), user_id: Number(w.user_id), username: w.username, full_name: w.full_name,
        amount: Number(w.amount), fee: Number(w.fee), net: Number(w.net), status: w.status, channel: w.channel,
        bank: w.bank, account_number: w.account_number, account_name: w.account_name, admin_note: w.admin_note,
        created_at: w.created_at, settled_at: w.settled_at,
      })),
      giftCodes: giftCodes.map((g) => ({
        id: Number(g.id), code: g.code, amount: Number(g.amount), max_uses: Number(g.max_uses),
        redeemed_count: Number(g.redeemed_count), expires_at: g.expires_at, note: g.note, active: !!g.active, created_at: g.created_at,
      })),
      settings,
      plans,
      support: threads.map((t) => ({
        id: Number(t.id), user_id: Number(t.user_id), username: t.username, full_name: t.full_name,
        status: t.status, member_unread: Number(t.member_unread || 0), admin_unread: Number(t.admin_unread || 0),
        last_message_at: t.last_message_at, created_at: t.created_at, messages: msgByThread.get(Number(t.id)) || [],
      })),
      audit: auditRows.map((a) => ({
        id: Number(a.id), actor_id: a.actor_id ? Number(a.actor_id) : null, actor_name: a.actor_name, action: a.action,
        target: a.target, meta: a.meta, created_at: a.created_at,
      })),
    };
    return json(out);
  });
}
