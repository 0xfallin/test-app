import { query, one, withLock } from './db.js';
import { DEFAULT_SETTINGS, round2 } from './catalog.js';
import { randomCode } from './password.js';

export const DAY_MS = 86400000;
export const CHANNELS = ['gcash', 'qrph', 'maya', 'gotyme'];
export const CHANNEL_LABELS = { gcash: 'GCash', qrph: 'QR Ph', maya: 'Maya', gotyme: 'GoTyme' };

export function manilaDay(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export function manilaYesterday(dayStr) {
  const [y, m, d] = dayStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d) - DAY_MS);
  return dt.toISOString().slice(0, 10);
}

export class AppError extends Error {
  constructor(message, status = 400, code = null) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function getSettings() {
  const rows = await query('SELECT key, value FROM site_config');
  const out = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if (r.key in out) out[r.key] = r.value;
    else out[r.key] = r.value;
  }
  return out;
}

export async function updateSettings(patch) {
  for (const [key, value] of Object.entries(patch || {})) {
    await query(
      `INSERT INTO site_config (key, value, updated_at) VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [key, JSON.stringify(value)]
    );
  }
}

export async function notify(userId, kind, title, body = null) {
  try {
    await query('INSERT INTO notifications (user_id, kind, title, body) VALUES ($1,$2,$3,$4)', [userId, kind, title, body]);
  } catch {
    // notifications are best-effort
  }
}

async function addLedger(userId, kind, amount, note = null, ref = null) {
  const amt = round2(amount);
  const [u] = await query(
    'UPDATE users SET balance = balance + $1 WHERE id = $2 RETURNING balance',
    [amt, userId]
  );
  const balanceAfter = Number(u.balance);
  const [row] = await query(
    `INSERT INTO ledger (user_id, kind, amount, balance_after, note, ref) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [userId, kind, amt, balanceAfter, note, ref]
  );
  return { balance: balanceAfter, ledger: row };
}

/** Returns the daily rate for a position in percentage points (e.g. 25 = 25%). */
export function ratesForPosition(pos) {
  const days = Math.max(1, Number(pos.plan_days || 200));
  const raw = Array.isArray(pos.rates) ? pos.rates : null;
  if (raw && raw.length) {
    const out = raw.slice(0, days).map(Number);
    const tail = out[out.length - 1];
    const fallback = Number.isFinite(tail) && tail > 0 ? tail : Number(pos.total_pct) / days;
    while (out.length < days) out.push(fallback);
    return out;
  }
  const flat = Number(pos.total_pct) / days;
  return Array.from({ length: days }, () => flat);
}

function rateForDay(pos, day) {
  const rates = ratesForPosition(pos);
  const idx = Math.min(Math.max(0, Number(day) || 0), rates.length - 1);
  return Number(rates[idx]);
}

/** Credits any daily payouts that have come due for a user. */
export async function settleUser(userId) {
  return withLock(async () => {
    const [user] = await query('SELECT id, username FROM users WHERE id = $1', [userId]);
    if (!user) return { credited: 0 };
    const positions = await query(
      `SELECT * FROM positions WHERE user_id = $1 AND is_complete = FALSE AND closed_at IS NULL ORDER BY id`,
      [userId]
    );
    let credited = 0;
    const now = Date.now();
    for (const pos of positions) {
      const activeMs = new Date(pos.active_at).getTime();
      const elapsed = Math.floor((now - activeMs) / DAY_MS) - Number(pos.extra_wait_days || 0);
      const dueDays = Math.min(Number(pos.plan_days), Math.max(0, elapsed));
      const from = Number(pos.earning_day || 0);
      if (dueDays > from) {
        let lastAmount = 0;
        let anyNew = false;
        for (let day = from; day < dueDays; day++) {
          const pct = rateForDay(pos, day);
          const amount = round2((Number(pos.principal) * pct) / 100);
          const inserted = await query(
            `INSERT INTO earnings (user_id, position_id, day, amount) VALUES ($1,$2,$3,$4)
             ON CONFLICT (position_id, day) DO NOTHING RETURNING id`,
            [userId, pos.id, day, amount]
          );
          if (inserted.length) {
            await addLedger(userId, 'earning', amount, `Daily output from ${pos.kind} robot`, `pos:${pos.id}`);
            credited = round2(credited + amount);
            lastAmount = amount;
            anyNew = true;
          }
        }
        await query('UPDATE positions SET earning_day = $1 WHERE id = $2', [dueDays, pos.id]);
        if (anyNew) {
          await notify(userId, 'bot', 'Daily output received', `Daily output from your ${pos.kind} robot has arrived: ₱${lastAmount.toFixed(2)}.`);
        }
      }
      if (dueDays >= Number(pos.plan_days)) {
        const finished = await query(
          `UPDATE positions SET is_complete = TRUE, closed_at = COALESCE(closed_at, NOW())
           WHERE id = $1 AND is_complete = FALSE RETURNING id`,
          [pos.id]
        );
        if (finished.length) {
          await notify(userId, 'complete', 'Run complete', `Your ${pos.kind} robot finished its run. All ${pos.plan_days} daily payouts have been credited.`);
        }
      }
    }
    return { credited };
  });
}

export async function settleAllUsers() {
  const users = await query('SELECT id FROM users');
  for (const u of users) {
    try {
      await settleUser(u.id);
    } catch {}
  }
}

async function findPlan(planId) {
  const [plan] = await query('SELECT * FROM plans WHERE id = $1', [planId]);
  return plan || null;
}

async function _buyRobot(user, planId, amount, settings) {
  const plan = await findPlan(planId);
  if (!plan || !plan.active) throw new AppError('That robot is not available right now.', 400);
  const amt = round2(Number(amount));
  if (!Number.isFinite(amt) || amt <= 0) throw new AppError('Enter a valid amount.', 400);
  const min = Number(plan.min_amount);
  const max = Number(plan.max_amount);
  if (amt < min) throw new AppError(`Minimum for ${plan.name} is ₱${min.toLocaleString('en-PH')}.`, 400);
  if (amt > max) throw new AppError(`Maximum for ${plan.name} is ₱${max.toLocaleString('en-PH')}.`, 400);
  const fresh = await one('SELECT * FROM users WHERE id = $1', [user.id]);
  if (Number(fresh.balance) < amt) {
    throw new AppError(`Not enough in wallet. You need ₱${(amt - Number(fresh.balance)).toFixed(2)} more.`, 400, 'insufficient');
  }

  const debit = await addLedger(fresh.id, 'purchase', -amt, `Hired · ${plan.name} (L${plan.level})`, plan.id);
  const [pos] = await query(
    `INSERT INTO positions (user_id, plan_id, kind, principal, plan_days, total_pct, active_at)
     VALUES ($1,$2,$3,$4,$5,$6,NOW()) RETURNING *`,
    [fresh.id, plan.id, plan.kind, amt, plan.days, plan.total_pct]
  );

  let bonus = 0;
  if (fresh.welcome_bonus_status !== 'credited' && Number(settings.welcome_bonus) > 0) {
    bonus = round2(settings.welcome_bonus);
    await addLedger(fresh.id, 'welcome_bonus', bonus, 'Welcome bonus unlocked', 'welcome');
    await query(`UPDATE users SET welcome_bonus_status = 'credited' WHERE id = $1`, [fresh.id]);
    await notify(fresh.id, 'bonus', 'Welcome bonus unlocked', `Your ₱${bonus.toFixed(2)} welcome bonus has been added to your wallet.`);
  }

  // Referral commissions up three levels
  let current = fresh;
  const pcts = [Number(settings.referral_pct_l1 || 0), Number(settings.referral_pct_l2 || 0), Number(settings.referral_pct_l3 || 0)];
  for (let level = 0; level < 3; level++) {
    if (!current.referred_by) break;
    const upline = await one('SELECT * FROM users WHERE id = $1', [current.referred_by]);
    if (!upline) break;
    const pct = pcts[level];
    if (pct > 0) {
      const commission = round2((amt * pct) / 100);
      if (commission > 0) {
        await addLedger(upline.id, 'referral_commission', commission, `Level ${level + 1} team commission from ${fresh.username}`, `l${level + 1}`);
        await notify(upline.id, 'team', 'Team commission received', `You earned ₱${commission.toFixed(2)} from ${fresh.username}'s hire.`);
      }
    }
    current = upline;
  }

  const latest = await one('SELECT balance FROM users WHERE id = $1', [fresh.id]);
  return { position: pos, plan, balance: Number(latest.balance), debit, bonus };
}

export async function buyRobot(userId, planId, amount) {
  return withLock(async () => {
    const user = await one('SELECT * FROM users WHERE id = $1', [userId]);
    if (!user) throw new AppError('Please sign in again.', 401);
    const settings = await getSettings();
    return await _buyRobot(user, planId, amount, settings);
  });
}

export async function createDeposit(userId, { amount, channel }) {
  const settings = await getSettings();
  const amt = round2(Number(amount));
  if (!CHANNELS.includes(channel)) throw new AppError('Choose a valid payment method.', 400);
  if (!Number.isFinite(amt) || amt <= 0) throw new AppError('Enter an amount.', 400);
  if (amt < Number(settings.min_deposit)) throw new AppError(`Minimum top-up is ₱${Number(settings.min_deposit).toLocaleString('en-PH')}.`, 400);
  if (amt > Number(settings.max_deposit)) throw new AppError(`Up to ₱${Number(settings.max_deposit).toLocaleString('en-PH')} per top-up.`, 400);
  const orderId = 'ETX' + Date.now().toString(36).toUpperCase() + randomCode(4);
  const [row] = await query(
    `INSERT INTO deposits (user_id, order_id, amount, channel, plan_id, is_topup, status)
     VALUES ($1,$2,$3,$4,NULL,TRUE,'pending') RETURNING *`,
    [userId, orderId, amt, channel]
  );
  return row;
}

/** Simulated payment confirmation: marks a pending deposit as paid and credits the wallet. */
export async function creditDeposit(orderId) {
  return withLock(async () => {
    const [dep] = await query('SELECT * FROM deposits WHERE order_id = $1', [orderId]);
    if (!dep) throw new AppError('Payment order not found.', 404);
    if (dep.status === 'credited') return { deposit: dep, already: true };
    if (dep.status === 'failed') throw new AppError('This payment failed. Please start a new one.', 400);
    const amount = round2(Number(dep.amount));
    const channelLabel = CHANNEL_LABELS[dep.channel] || dep.channel;
    await addLedger(dep.user_id, 'deposit', amount, `Top-up via ${channelLabel}`, dep.order_id);
    const [updated] = await query(
      `UPDATE deposits SET status = 'credited', paid_amount = $1, settled_at = NOW(), position_id = NULL,
       processor_message = $2 WHERE order_id = $3 RETURNING *`,
      [amount, 'Payment confirmed', orderId]
    );
    await notify(
      dep.user_id,
      'topup',
      'Top-up received',
      `₱${amount.toFixed(2)} was added to your wallet via ${channelLabel}.`
    );
    return { deposit: updated, positionId: null, purchaseError: null };
  });
}

export async function failDeposit(orderId) {
  return withLock(async () => {
    const [updated] = await query(
      `UPDATE deposits SET status = 'failed', processor_message = 'Cancelled by user' WHERE order_id = $1 AND status = 'pending' RETURNING *`,
      [orderId]
    );
    return updated || null;
  });
}

function walletLabel(w) {
  if (!w) return 'wallet';
  return w.kind === 'bank' ? w.bank || 'Bank' : (CHANNEL_LABELS[w.channel] || w.channel);
}

export async function requestWithdrawal(userId, { amount, walletKind = null }) {
  return withLock(async () => {
    const [user] = await query('SELECT * FROM users WHERE id = $1', [userId]);
    if (!user) throw new AppError('Please sign in again.', 401);
    const settings = await getSettings();
    if (settings.withdraw_locked_all) throw new AppError('Payouts are under maintenance. Please try again shortly.', 400);
    if (user.withdraw_locked) throw new AppError('Withdrawals on hold. Your account is under review — please contact support.', 400);
    const amt = round2(Number(amount));
    if (!Number.isFinite(amt) || amt <= 0) throw new AppError('Enter an amount.', 400);
    if (Math.abs(amt - Math.round(amt)) > 0.0001) throw new AppError('Whole pesos only.', 400);
    const min = Number(settings.min_withdraw);
    const max = Number(settings.max_withdraw);
    if (amt < min) throw new AppError(`Minimum withdrawal is ₱${min.toLocaleString('en-PH')}.`, 400);
    if (amt > max) throw new AppError(`Maximum withdrawal is ₱${max.toLocaleString('en-PH')}.`, 400);
    if (amt > Number(user.balance)) throw new AppError('Not enough in wallet.', 400);

    const existing = await query(
      `SELECT id FROM withdrawals WHERE user_id = $1 AND status IN ('pending','processing') LIMIT 1`,
      [userId]
    );
    if (existing.length) throw new AppError('A withdrawal is in progress. Please wait for it to finish.', 400);

    const wallets = await query('SELECT * FROM payout_wallets WHERE user_id = $1', [userId]);
    if (!wallets.length) throw new AppError('Add a payout wallet first.', 400, 'no_wallet');
    const wallet = walletKind ? wallets.find((w) => w.kind === walletKind) : wallets[0];
    if (!wallet) throw new AppError('Add a payout wallet first.', 400, 'no_wallet');

    const fee = round2(Number(settings.withdraw_fee_flat || 0) + (amt * Number(settings.withdraw_fee_pct || 0)) / 100);
    const net = round2(amt - fee);
    if (net <= 0) throw new AppError('Amount is too small after fees.', 400);
    const label = walletLabel(wallet);

    await addLedger(userId, 'withdrawal', -amt, `Withdrawal to ${label}`, label);

    const autoLimit = Number(settings.auto_approve_limit || 0);
    const auto = autoLimit > 0 && net <= autoLimit;
    const [wd] = await query(
      `INSERT INTO withdrawals (user_id, amount, fee, net, status, channel, bank, account_number, account_name, admin_note, settled_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [
        userId, amt, fee, net,
        auto ? 'paid' : 'pending',
        wallet.channel, wallet.bank || null, wallet.account_number, wallet.account_name,
        auto ? 'Auto-approved' : null,
        auto ? new Date().toISOString() : null,
      ]
    );
    await notify(
      userId,
      'withdrawal',
      auto ? 'Withdrawal paid' : 'Withdrawal requested',
      auto
        ? `₱${net.toFixed(2)} was sent to your ${label} account.`
        : `Your withdrawal of ₱${amt.toFixed(2)} to ${label} is being reviewed.`
    );
    const latest = await one('SELECT balance FROM users WHERE id = $1', [userId]);
    return { withdrawal: wd, balance: Number(latest.balance) };
  });
}

export async function processWithdrawal(id, action, note = '', actor = null) {
  return withLock(async () => {
    const [wd] = await query('SELECT * FROM withdrawals WHERE id = $1', [id]);
    if (!wd) throw new AppError('Withdrawal not found.', 404);
    if (wd.status === 'paid' || wd.status === 'rejected' || wd.status === 'failed') {
      throw new AppError(`This withdrawal is already ${wd.status}.`, 400);
    }
    const cleanNote = String(note || '').trim() || null;
    if (action === 'approve') {
      const [updated] = await query(
        `UPDATE withdrawals SET status = 'paid', settled_at = NOW(), admin_note = COALESCE($1, admin_note) WHERE id = $2 RETURNING *`,
        [cleanNote, id]
      );
      await notify(wd.user_id, 'withdrawal', 'Withdrawal paid', `₱${Number(wd.net).toFixed(2)} was sent to your ${wd.bank || CHANNEL_LABELS[wd.channel] || wd.channel} account.`);
      return { withdrawal: updated };
    }
    if (action === 'reject') {
      const [updated] = await query(
        `UPDATE withdrawals SET status = 'rejected', settled_at = NOW(), admin_note = COALESCE($1, admin_note) WHERE id = $2 RETURNING *`,
        [cleanNote, id]
      );
      await addLedger(wd.user_id, 'withdrawal_return', Number(wd.amount), 'Withdrawal returned', `wd:${wd.id}`);
      await notify(wd.user_id, 'withdrawal', 'Withdrawal declined', cleanNote ? `Your withdrawal was declined: ${cleanNote}. The amount was returned to your wallet.` : 'Your withdrawal was declined. The amount was returned to your wallet.');
      return { withdrawal: updated };
    }
    if (action === 'processing') {
      const [updated] = await query(
        `UPDATE withdrawals SET status = 'processing', admin_note = COALESCE($1, admin_note) WHERE id = $2 RETURNING *`,
        [cleanNote, id]
      );
      return { withdrawal: updated };
    }
    throw new AppError('Unknown action.', 400);
  });
}

export async function checkinStatus(userId) {
  const today = manilaDay();
  const [todayRow] = await query('SELECT * FROM checkins WHERE user_id = $1 AND day = $2', [userId, today]);
  const recent = await query(
    'SELECT day, amount FROM checkins WHERE user_id = $1 ORDER BY day DESC LIMIT 30',
    [userId]
  );
  let streak = 0;
  if (todayRow) {
    streak = 1;
    let cursor = manilaYesterday(today);
    const set = new Set(recent.map((r) => r.day));
    while (set.has(cursor)) {
      streak++;
      cursor = manilaYesterday(cursor);
    }
  } else if (recent.length) {
    let cursor = manilaYesterday(today);
    const set = new Set(recent.map((r) => r.day));
    while (set.has(cursor)) {
      streak++;
      cursor = manilaYesterday(cursor);
    }
  }
  const settings = await getSettings();
  const rewards = settings.checkin_rewards;
  const dayIndex = todayRow ? (streak - 1) % rewards.length : streak % rewards.length;
  return {
    today,
    claimed: !!todayRow,
    claimed_amount: todayRow ? Number(todayRow.amount) : 0,
    streak,
    next_index: dayIndex,
    next_reward: Number(rewards[dayIndex] || 0),
    rewards,
    recent: recent.map((r) => ({ day: r.day, amount: Number(r.amount) })),
  };
}

export async function doCheckin(userId) {
  return withLock(async () => {
    const today = manilaDay();
    const existing = await one('SELECT id FROM checkins WHERE user_id = $1 AND day = $2', [userId, today]);
    if (existing) throw new AppError('You already checked in today. Come back tomorrow!', 400);
    const status = await checkinStatus(userId);
    const idx = status.streak % status.rewards.length;
    const amount = round2(status.rewards[idx]);
    await query('INSERT INTO checkins (user_id, day, amount) VALUES ($1,$2,$3)', [userId, today, amount]);
    await addLedger(userId, 'checkin', amount, `Daily check-in · day ${status.streak + 1}`, today);
    await notify(userId, 'checkin', 'Daily check-in reward', `You received ₱${amount.toFixed(2)} for checking in today.`);
    const latest = await one('SELECT balance FROM users WHERE id = $1', [userId]);
    return { amount, streak: status.streak + 1, balance: Number(latest.balance) };
  });
}

export async function capsuleStatus(userId) {
  const today = manilaDay();
  const [todayRow] = await query('SELECT * FROM capsule_spins WHERE user_id = $1 AND day = $2', [userId, today]);
  const history = await query('SELECT * FROM capsule_spins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20', [userId]);
  const settings = await getSettings();
  return {
    today,
    spun: !!todayRow,
    today_prize: todayRow ? Number(todayRow.prize) : null,
    today_label: todayRow ? todayRow.label : null,
    prizes: settings.capsule_prizes,
    history: history.map((h) => ({ id: h.id, day: h.day, prize: Number(h.prize), label: h.label, created_at: h.created_at })),
  };
}

export async function spinCapsule(userId) {
  return withLock(async () => {
    const today = manilaDay();
    const existing = await one('SELECT id FROM capsule_spins WHERE user_id = $1 AND day = $2', [userId, today]);
    if (existing) throw new AppError('Your free capsule for today is used up. Come back tomorrow!', 400);
    const settings = await getSettings();
    const prizes = (settings.capsule_prizes || []).filter((p) => Number(p.amount) >= 0 && Number(p.weight) > 0);
    if (!prizes.length) throw new AppError('No prizes configured.', 400);
    const total = prizes.reduce((s, p) => s + Number(p.weight), 0);
    let roll = Math.random() * total;
    let chosen = prizes[prizes.length - 1];
    for (const p of prizes) {
      roll -= Number(p.weight);
      if (roll <= 0) { chosen = p; break; }
    }
    const amount = round2(chosen.amount);
    const [row] = await query(
      'INSERT INTO capsule_spins (user_id, day, prize, label) VALUES ($1,$2,$3,$4) RETURNING *',
      [userId, today, amount, chosen.label || `₱${amount}`]
    );
    await addLedger(userId, 'capsule', amount, 'Lucky capsule prize', today);
    await notify(userId, 'capsule', 'Lucky capsule', `You won ₱${amount.toFixed(2)} from today's lucky capsule!`);
    const latest = await one('SELECT balance FROM users WHERE id = $1', [userId]);
    return { spin: row, amount, label: chosen.label || `₱${amount}`, balance: Number(latest.balance) };
  });
}

export async function redeemGiftCode(userId, rawCode) {
  return withLock(async () => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) throw new AppError('Enter a gift code.', 400);
    const [gc] = await query('SELECT * FROM gift_codes WHERE code = $1', [code]);
    if (!gc) throw new AppError('That gift code was not found.', 400, 'not_found');
    if (!gc.active) throw new AppError('That gift code is no longer active.', 400, 'inactive');
    if (gc.expires_at && new Date(gc.expires_at).getTime() < Date.now()) throw new AppError('That gift code has expired.', 400, 'expired');
    if (Number(gc.redeemed_count) >= Number(gc.max_uses)) throw new AppError('That gift code has already been fully claimed.', 400, 'exhausted');
    const existing = await one('SELECT id FROM gift_code_redemptions WHERE gift_code_id = $1 AND user_id = $2', [gc.id, userId]);
    if (existing) throw new AppError('You have already used that gift code.', 400, 'already_used');
    const amount = round2(gc.amount);
    await query('INSERT INTO gift_code_redemptions (gift_code_id, user_id, amount) VALUES ($1,$2,$3)', [gc.id, userId, amount]);
    await query('UPDATE gift_codes SET redeemed_count = redeemed_count + 1 WHERE id = $1', [gc.id]);
    await addLedger(userId, 'gift_code', amount, `Gift code ${code}`, code);
    await notify(userId, 'giftcode', 'Gift code redeemed', `₱${amount.toFixed(2)} from code ${code} was added to your wallet.`);
    const latest = await one('SELECT balance FROM users WHERE id = $1', [userId]);
    return { amount, code, balance: Number(latest.balance) };
  });
}

export async function payoutWalletList(userId) {
  const wallets = await query('SELECT * FROM payout_wallets WHERE user_id = $1 ORDER BY kind, id', [userId]);
  return wallets.map((w) => ({
    id: w.id, kind: w.kind, channel: w.channel, bank: w.bank, account_number: w.account_number, account_name: w.account_name, created_at: w.created_at,
  }));
}

export async function savePayoutWallet(userId, { kind, channel, bank, account_number, account_name }) {
  return withLock(async () => {
    if (!['ewallet', 'bank'].includes(kind)) throw new AppError('Choose e-wallet or bank.', 400);
    const name = String(account_name || '').trim().replace(/\s+/g, ' ');
    if (name.length < 2) throw new AppError('Enter the account holder name.', 400);
    const number = String(account_number || '').replace(/[\s-]/g, '');
    let cleanChannel;
    let cleanBank = null;
    if (kind === 'ewallet') {
      if (!['gcash', 'maya', 'gotyme'].includes(channel)) throw new AppError('Choose GCash, Maya or GoTyme.', 400);
      if (channel === 'gotyme') {
        if (!/^01\d{9,10}$/.test(number)) throw new AppError('Enter a valid GoTyme account number (starts with 01).', 400);
      } else if (!/^09\d{9}$/.test(number)) {
        throw new AppError(`Enter a valid ${channel === 'gcash' ? 'GCash' : 'Maya'} mobile number (09XXXXXXXXX).`, 400);
      }
      cleanChannel = channel;
    } else {
      cleanChannel = channel === 'maya' ? 'maya' : channel === 'gotyme' ? 'gotyme' : 'bank';
      if (!bank || !String(bank).trim()) throw new AppError('Choose your bank.', 400);
      if (!/^\d{6,20}$/.test(number)) throw new AppError('Enter a valid bank account number.', 400);
      cleanBank = String(bank).trim();
      cleanChannel = 'bank';
    }
    const active = await query(
      `SELECT id FROM withdrawals WHERE user_id = $1 AND status IN ('pending','processing') LIMIT 1`,
      [userId]
    );
    if (active.length) throw new AppError('A withdrawal is still being processed. You can change your wallet once it is done.', 400);
    await query(
      `INSERT INTO payout_wallets (user_id, kind, channel, bank, account_number, account_name)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (user_id, kind) DO UPDATE SET channel = EXCLUDED.channel, bank = EXCLUDED.bank,
         account_number = EXCLUDED.account_number, account_name = EXCLUDED.account_name, created_at = NOW()`,
      [userId, kind, cleanChannel, cleanBank, number, name]
    );
    return await payoutWalletList(userId);
  });
}

export async function removePayoutWallet(userId, kind) {
  return withLock(async () => {
    const active = await query(
      `SELECT id FROM withdrawals WHERE user_id = $1 AND status IN ('pending','processing') LIMIT 1`,
      [userId]
    );
    if (active.length) throw new AppError('A withdrawal is still being processed. You can remove this wallet once it is done.', 400);
    await query('DELETE FROM payout_wallets WHERE user_id = $1 AND kind = $2', [userId, kind]);
    return await payoutWalletList(userId);
  });
}

async function teamMembersAtLevel(userId, level) {
  const users = [];
  let frontier = [userId];
  for (let l = 1; l <= level; l++) {
    if (!frontier.length) break;
    const placeholders = frontier.map((_, i) => `$${i + 1}`).join(',');
    const rows = await query(
      `SELECT id, username, full_name, avatar_key, created_at, referred_by FROM users WHERE referred_by IN (${placeholders}) ORDER BY created_at DESC`,
      frontier
    );
    if (l === level) return rows;
    frontier = rows.map((r) => r.id);
  }
  return users;
}

export async function referralStats(userId, origin = '') {
  const l1 = await teamMembersAtLevel(userId, 1);
  const l2 = await teamMembersAtLevel(userId, 2);
  const l3 = await teamMembersAtLevel(userId, 3);
  const allIds = [...l1, ...l2, ...l3].map((u) => Number(u.id));
  let teamVolume = 0;
  const memberStats = [];
  if (allIds.length) {
    const placeholders = allIds.map((_, i) => `$${i + 1}`).join(',');
    const vols = await query(
      `SELECT user_id, COALESCE(SUM(-amount), 0)::numeric AS invested FROM ledger
       WHERE kind = 'purchase' AND user_id IN (${placeholders}) GROUP BY user_id`,
      allIds
    );
    const map = new Map(vols.map((v) => [Number(v.user_id), Number(v.invested)]));
    teamVolume = [...map.values()].reduce((s, v) => s + v, 0);
    for (const u of l1) memberStats.push({ username: u.username, full_name: u.full_name, avatar_key: u.avatar_key || 'nova', joined_at: u.created_at, invested: map.get(Number(u.id)) || 0, level: 1, active: (map.get(Number(u.id)) || 0) > 0 });
    for (const u of l2) memberStats.push({ username: u.username, full_name: u.full_name, avatar_key: u.avatar_key || 'nova', joined_at: u.created_at, invested: map.get(Number(u.id)) || 0, level: 2, active: (map.get(Number(u.id)) || 0) > 0 });
    for (const u of l3) memberStats.push({ username: u.username, full_name: u.full_name, avatar_key: u.avatar_key || 'nova', joined_at: u.created_at, invested: map.get(Number(u.id)) || 0, level: 3, active: (map.get(Number(u.id)) || 0) > 0 });
  }
  const [commRow] = await query(
    `SELECT COALESCE(SUM(amount), 0)::numeric AS total FROM ledger WHERE user_id = $1 AND kind = 'referral_commission'`,
    [userId]
  );
  const [commPeriod] = await query(
    `SELECT
       COALESCE(SUM(amount) FILTER (WHERE (created_at AT TIME ZONE 'Asia/Manila') >= date_trunc('day', NOW() AT TIME ZONE 'Asia/Manila')), 0)::numeric AS today,
       COALESCE(SUM(amount) FILTER (WHERE (created_at AT TIME ZONE 'Asia/Manila') >= date_trunc('week', NOW() AT TIME ZONE 'Asia/Manila')), 0)::numeric AS week
     FROM ledger WHERE user_id = $1 AND kind = 'referral_commission'`,
    [userId]
  );
  const commByLevelRows = await query(
    `SELECT ref, COALESCE(SUM(amount), 0)::numeric AS total FROM ledger
     WHERE user_id = $1 AND kind = 'referral_commission' GROUP BY ref`,
    [userId]
  );
  const commByLevel = { l1: 0, l2: 0, l3: 0 };
  for (const r of commByLevelRows) {
    if (r.ref === 'l1' || r.ref === 'l2' || r.ref === 'l3') commByLevel[r.ref] = Number(r.total) || 0;
  }
  const feedRows = await query(
    `SELECT id, amount, note, ref, created_at FROM ledger
     WHERE user_id = $1 AND kind = 'referral_commission'
     ORDER BY created_at DESC, id DESC LIMIT 40`,
    [userId]
  );
  const [me] = await query('SELECT username, referral_code FROM users WHERE id = $1', [userId]);
  const settings = await getSettings();
  const goalsCfg = settings.team_goals || {};
  const claims = await query('SELECT tier FROM team_goal_claims WHERE user_id = $1', [userId]);
  const claimed = new Set(claims.map((c) => Number(c.tier)));
  const tiers = (goalsCfg.tiers || []).map((t) => ({
    tier: Number(t.tier), target: Number(t.target), reward: Number(t.reward),
    claimed: claimed.has(Number(t.tier)),
    ready: !claimed.has(Number(t.tier)) && teamVolume >= Number(t.target),
    progress: Math.min(100, Math.round((teamVolume / Math.max(1, Number(t.target))) * 100)),
  }));
  const leaderboard = await query(
    `SELECT u.username, u.referral_code, COUNT(r.id)::int AS invites
     FROM users u JOIN users r ON r.referred_by = u.id
     WHERE u.role = 'member' GROUP BY u.id, u.username, u.referral_code ORDER BY invites DESC, u.id ASC LIMIT 10`
  );
  const base = origin || '';
  return {
    code: me?.referral_code || '',
    link: base ? `${base}/signup?ref=${me?.referral_code || ''}` : `/signup?ref=${me?.referral_code || ''}`,
    counts: { l1: l1.length, l2: l2.length, l3: l3.length, total: allIds.length },
    team_volume: round2(teamVolume),
    commissions: Number(commRow.total),
    commissions_today: Number(commPeriod?.today || 0),
    commissions_week: Number(commPeriod?.week || 0),
    commissions_by_level: commByLevel,
    commission_feed: feedRows.map((r) => ({ id: Number(r.id), amount: Number(r.amount), note: r.note, ref: r.ref, created_at: r.created_at })),
    pcts: [Number(settings.referral_pct_l1), Number(settings.referral_pct_l2), Number(settings.referral_pct_l3)],
    members: memberStats,
    goals: { enabled: !!goalsCfg.enabled, tiers },
    leaderboard: leaderboard.map((r, i) => ({ rank: i + 1, username: r.username, invites: Number(r.invites) })),
  };
}

export async function claimTeamGoal(userId, tier) {
  return withLock(async () => {
    const settings = await getSettings();
    const goalsCfg = settings.team_goals || {};
    if (!goalsCfg.enabled) throw new AppError('Team goals are not available right now.', 400);
    const tierCfg = (goalsCfg.tiers || []).find((t) => Number(t.tier) === Number(tier));
    if (!tierCfg) throw new AppError('That team goal does not exist.', 400);
    const stats = await referralStats(userId);
    if (stats.team_volume < Number(tierCfg.target)) throw new AppError("Your team hasn't reached this target yet.", 400);
    const existing = await one('SELECT id FROM team_goal_claims WHERE user_id = $1 AND tier = $2', [userId, Number(tier)]);
    if (existing) throw new AppError('This tier is already claimed.', 400);
    const reward = round2(tierCfg.reward);
    await query('INSERT INTO team_goal_claims (user_id, tier, reward) VALUES ($1,$2,$3)', [userId, Number(tier), reward]);
    await addLedger(userId, 'team_goal', reward, `Team goal tier ${tier} reward`, `tier:${tier}`);
    await notify(userId, 'team', 'Team goal reward', `Your team reached a new goal. ₱${reward.toFixed(2)} was added to your wallet.`);
    const latest = await one('SELECT balance FROM users WHERE id = $1', [userId]);
    return { amount: reward, balance: Number(latest.balance) };
  });
}

export async function weeklyEarnings(userId, days = 7) {
  const nowMs = Date.now();
  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = manilaDay(new Date(nowMs - i * DAY_MS));
    buckets.push({ day, label: '', total: 0, parts: { bots: 0, team: 0, perks: 0 } });
  }
  const startMs = new Date(`${buckets[0].day}T00:00:00+08:00`).getTime();
  const endMs = new Date(`${buckets[buckets.length - 1].day}T00:00:00+08:00`).getTime() + DAY_MS;
  const [earningRows, ledgerRows] = await Promise.all([
    query(
      `SELECT e.amount, e.day, p.active_at, COALESCE(p.extra_wait_days, 0) AS extra_wait_days
       FROM earnings e JOIN positions p ON p.id = e.position_id
       WHERE e.user_id = $1
         AND p.active_at + ((e.day + 1 + COALESCE(p.extra_wait_days, 0)) * INTERVAL '1 day') >= $2
         AND p.active_at + ((e.day + 1 + COALESCE(p.extra_wait_days, 0)) * INTERVAL '1 day') < $3
       ORDER BY e.id ASC`,
      [userId, new Date(startMs), new Date(endMs)]
    ),
    query(
      `SELECT kind, amount, created_at FROM ledger
       WHERE user_id = $1 AND kind IN ('loss','referral_commission','capsule','checkin','gift_code','team_goal','welcome_bonus')
         AND created_at >= $2 AND created_at < $3
       ORDER BY created_at ASC`,
      [userId, new Date(startMs), new Date(endMs)]
    ),
  ]);
  const kindPart = {
    loss: 'bots',
    referral_commission: 'team',
    capsule: 'perks', checkin: 'perks', gift_code: 'perks', team_goal: 'perks', welcome_bonus: 'perks',
  };
  const idx = new Map(buckets.map((b, i) => [b.day, i]));
  const add = (dayKey, part, amount) => {
    const i = idx.get(dayKey);
    if (i == null || !part) return;
    const v = Number(amount) || 0;
    buckets[i].parts[part] = round2(buckets[i].parts[part] + v);
    buckets[i].total = round2(buckets[i].total + v);
  };
  for (const r of earningRows) {
    const dueMs = new Date(r.active_at).getTime() + (Number(r.day) + 1 + Number(r.extra_wait_days || 0)) * DAY_MS;
    add(manilaDay(new Date(dueMs)), 'bots', r.amount);
  }
  for (const r of ledgerRows) {
    add(manilaDay(new Date(r.created_at)), kindPart[r.kind], r.amount);
  }
  const labels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  for (const b of buckets) {
    b.label = labels[new Date(b.day + 'T12:00:00+08:00').getDay()];
  }
  return buckets;
}

export function positionView(pos, nowMs = Date.now()) {
  const planDays = Number(pos.plan_days || 200);
  const principal = Number(pos.principal);
  const totalPct = Number(pos.total_pct);
  const activeMs = new Date(pos.active_at).getTime();
  const extraWait = Number(pos.extra_wait_days || 0);
  const elapsed = Math.max(0, Math.floor((nowMs - activeMs) / DAY_MS));
  const earningDay = Number(pos.earning_day || 0);
  const completed = !!pos.is_complete;
  const rates = ratesForPosition(pos);
  const todayRate = rateForDay(pos, Math.min(earningDay, planDays - 1));
  const daily = round2((principal * todayRate) / 100);
  const totalReturn = round2(principal * totalPct / 100);
  return {
    ...pos,
    id: Number(pos.id),
    principal,
    plan_days: planDays,
    total_pct: totalPct,
    rates,
    earning_day: earningDay,
    extra_wait_days: extraWait,
    progress_pct: Math.min(100, Math.round((earningDay / planDays) * 100)),
    daily_amount: daily,
    today_amount: daily,
    total_return: totalReturn,
    total_profit: totalReturn,
    earned_so_far: round2((Number(pos.earned_so_far) || 0)),
    next_payout_at: completed ? null : new Date(activeMs + (earningDay + 1 + extraWait) * DAY_MS).toISOString(),
    status: completed ? 'ended' : elapsed >= 1 + extraWait ? 'working' : 'charging',
  };
}

export async function sanitizeLedgerRow(row) {
  return {
    id: Number(row.id), kind: row.kind, amount: Number(row.amount), balance_after: row.balance_after == null ? null : Number(row.balance_after),
    note: row.note, ref: row.ref, created_at: row.created_at,
  };
}
