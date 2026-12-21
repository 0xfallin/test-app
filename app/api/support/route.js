import { query, one } from '../../../lib/db.js';
import { handle, json, readJson, requireUser } from '../../../lib/http.js';
import { audit } from '../../../lib/auth.js';

export const dynamic = 'force-dynamic';

async function loadThread(userId, { markRead = true } = {}) {
  let thread = await one('SELECT * FROM support_threads WHERE user_id = $1', [userId]);
  if (!thread) return { thread: null, messages: [] };
  if (markRead && Number(thread.member_unread || 0) > 0) {
    await query('UPDATE support_threads SET member_unread = 0 WHERE id = $1', [thread.id]);
    thread = { ...thread, member_unread: 0 };
  }
  const messages = await query('SELECT * FROM support_messages WHERE thread_id = $1 ORDER BY created_at ASC, id ASC LIMIT 300', [thread.id]);
  return {
    thread: {
      id: Number(thread.id), status: thread.status, last_message_at: thread.last_message_at, created_at: thread.created_at,
    },
    messages: messages.map((m) => ({ id: Number(m.id), sender: m.sender, body: m.body, created_at: m.created_at })),
  };
}

function autoReply(text) {
  const t = text.toLowerCase();
  if (/top.?up|deposit|gcash|maya|qr|pay/.test(t)) {
    return 'For top-ups: open Top up, enter your amount, choose GCash, QR Ph, Maya or GoTyme, then tap “I have paid”. Your wallet updates right away and any robot you picked is hired automatically.';
  }
  if (/withdraw|payout|cash.?out|bank/.test(t)) {
    return 'For withdrawals: first add a payout wallet (GCash, Maya, GoTyme or bank), then go to Withdraw and enter a whole-peso amount. Requests are reviewed 24/7 and you can track every status in Withdraw history.';
  }
  if (/robot|hire|bot|position|daily|payout time/.test(t)) {
    return 'Each robot works for 200 days and pays a fixed daily output into your wallet. You can hire with wallet balance or top up directly for a robot. Open My fleet to see progress, next payout and earnings for each robot.';
  }
  if (/refer|invite|team|commission/.test(t)) {
    return 'Share your referral link from the Team page. You earn level 1–3 commissions when your invited members hire robots, and team volume unlocks extra goal rewards.';
  }
  if (/password|login|log in|account|number/.test(t)) {
    return 'You can change your password from Account → Password. If you are locked out, our team can help verify your account here.';
  }
  return 'Thanks for reaching out! A support teammate will read this shortly. In the meantime, you can check My fleet, Activity or the top-up guide for quick answers.';
}

export async function GET() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    return json({ ok: true, ...(await loadThread(user.id)) });
  });
}

export async function POST(req) {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    const body = await readJson(req);
    const text = String(body.body || body.message || '').trim().slice(0, 2000);
    if (!text) return json({ error: 'Write a message first.' }, 400);
    let thread = await one('SELECT * FROM support_threads WHERE user_id = $1', [user.id]);
    if (!thread) {
      const [row] = await query('INSERT INTO support_threads (user_id, status, member_unread, admin_unread) VALUES ($1, $2, 0, 1) RETURNING *', [user.id, 'open']);
      thread = row;
    } else {
      await query(
        "UPDATE support_threads SET status = 'open', admin_unread = admin_unread + 1, last_message_at = NOW() WHERE id = $1",
        [thread.id]
      );
    }
    await query('INSERT INTO support_messages (thread_id, sender, body) VALUES ($1, $2, $3)', [thread.id, 'member', text]);
    // Auto-acknowledgement when no human agent has joined the thread yet.
    const adminRows = await query("SELECT id FROM support_messages WHERE thread_id = $1 AND sender = 'support' AND body NOT LIKE '[Auto]%' LIMIT 1", [thread.id]);
    const settingsRow = await one("SELECT value FROM site_config WHERE key = 'support_auto'");
    const autoOn = settingsRow ? settingsRow.value !== false : true;
    if (autoOn && adminRows.length === 0) {
      await query('INSERT INTO support_messages (thread_id, sender, body) VALUES ($1, $2, $3)', [thread.id, 'support', `[Auto] ${autoReply(text)}`]);
      await query('UPDATE support_threads SET member_unread = member_unread + 1 WHERE id = $1', [thread.id]);
    }
    await query('UPDATE support_threads SET last_message_at = NOW() WHERE id = $1', [thread.id]);
    await audit(user, 'support_message', user.username);
    return json({ ok: true, ...(await loadThread(user.id)) });
  });
}

export async function PATCH() {
  return handle(async () => {
    const { user, res } = await requireUser();
    if (res) return res;
    await query('UPDATE support_threads SET member_unread = 0 WHERE user_id = $1', [user.id]);
    return json({ ok: true });
  });
}
