import fs from 'node:fs';
import path from 'node:path';
import { PLAN_CATALOG, DEFAULT_SETTINGS } from './catalog.js';
import { hashPassword } from './password.js';

const g = globalThis;
const state = g.__etxDbState || (g.__etxDbState = {
  init: null,
  mode: null,
  pg: null,
  neon: null,
  chain: Promise.resolve(),
});

function schemaSql() {
  const candidates = [
    path.join(process.cwd(), 'lib', 'schema.sql'),
    path.join(process.cwd(), '.next', 'standalone', 'lib', 'schema.sql'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8');
  }
  throw new Error('schema.sql not found');
}

export function withLock(fn) {
  const run = state.chain.then(fn, fn);
  state.chain = run.then(() => undefined, () => undefined);
  return run;
}

async function rawQuery(text, params = []) {
  if (state.mode === 'neon') {
    return await state.neon.query(text, params);
  }
  const res = await state.pg.query(text, params);
  return res.rows;
}

async function tableExists(name) {
  const rows = await rawQuery(`SELECT to_regclass($1) AS t`, [`public.${name}`]);
  return !!(rows[0] && rows[0].t);
}

async function runSeed() {
  const [{ count }] = await rawQuery('SELECT COUNT(*)::int AS count FROM users');
  if (Number(count) > 0) return;

  for (const p of PLAN_CATALOG) {
    await rawQuery(
      `INSERT INTO plans (id, kind, name, tier, level, days, total_pct, min_amount, max_amount, sort, active, tagline, blurb, color_a, color_b)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,TRUE,$11,$12,$13,$14) ON CONFLICT (id) DO NOTHING`,
      [p.id, p.kind, p.name, p.tier, p.level, p.days, p.total_pct, p.min_amount, p.max_amount, p.sort, p.tagline, p.blurb, p.color_a, p.color_b]
    );
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await rawQuery(
      `INSERT INTO site_config (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING`,
      [key, JSON.stringify(value)]
    );
  }

  const adminHash = hashPassword('Admin@12345');
  const memberHash = hashPassword('Member@12345');
  const csrHash = hashPassword('Csr@12345');

  const [admin] = await rawQuery(
    `INSERT INTO users (username, password_hash, role, full_name, referral_code, must_change_password, avatar_key)
     VALUES ('9170000001', $1, 'admin', 'EmotradeX Admin', 'ADMIN001', FALSE, 'nova') RETURNING id`,
    [adminHash]
  );
  const [csr] = await rawQuery(
    `INSERT INTO users (username, password_hash, role, full_name, referral_code, must_change_password, avatar_key)
     VALUES ('9170000003', $1, 'csr', 'Support Team', 'CARE0003', FALSE, 'radar') RETURNING id`,
    [csrHash]
  );
  const [member] = await rawQuery(
    `INSERT INTO users (username, password_hash, role, full_name, referral_code, balance, welcome_bonus_status, avatar_key)
     VALUES ('9170000002', $1, 'member', 'Juan Dela Cruz', 'JUAN2026', 570, 'credited', 'nova') RETURNING id`,
    [memberHash]
  );
  const [maria] = await rawQuery(
    `INSERT INTO users (username, password_hash, role, full_name, referral_code, referred_by, balance, welcome_bonus_status, avatar_key, created_at)
     VALUES ('9170000004', $1, 'member', 'Maria Santos', 'MARIA004', $2, 850, 'credited', 'sprout', NOW() - INTERVAL '2 days') RETURNING id`,
    [memberHash, member.id]
  );
  const [pedro] = await rawQuery(
    `INSERT INTO users (username, password_hash, role, full_name, referral_code, referred_by, balance, avatar_key, created_at)
     VALUES ('9170000005', $1, 'member', 'Pedro Reyes', 'PEDRO005', $2, 0, 'zippy', NOW() - INTERVAL '1 day') RETURNING id`,
    [memberHash, member.id]
  );
  void pedro;

  // Ledger for main demo member: top-up, two hires, welcome bonus, referral commission
  const memberLedger = [
    ['deposit', 1500, 1500, 'Top-up via GCash', 'SEED-TOPUP-1', "NOW() - INTERVAL '6 days'"],
    ['purchase', -300, 1200, 'Hired · Sprout (L1)', 'b1', "NOW() - INTERVAL '5 days'"],
    ['purchase', -800, 400, 'Hired · Radar (L2)', 'b2', "NOW() - INTERVAL '4 days'"],
    ['welcome_bonus', 50, 450, 'Welcome bonus unlocked', null, "NOW() - INTERVAL '5 days' + INTERVAL '2 minutes'"],
    ['referral_commission', 120, 570, 'Level 1 team commission from Maria Santos', null, "NOW() - INTERVAL '2 days' + INTERVAL '5 minutes'"],
  ];
  for (const [kind, amount, after, note, ref, when] of memberLedger) {
    await rawQuery(
      `INSERT INTO ledger (user_id, kind, amount, balance_after, note, ref, created_at) VALUES ($1,$2,$3,$4,$5,$6, ${when})`,
      [member.id, kind, amount, after, note, ref]
    );
  }

  // Maria: top-up 2300, hire zippy 1500, welcome bonus 50 -> 850 + earnings settle later
  const mariaLedger = [
    ['deposit', 2300, 2300, 'Top-up via Maya', 'SEED-TOPUP-2', "NOW() - INTERVAL '2 days'"],
    ['purchase', -1500, 800, 'Hired · Zippy (L3)', 'b3', "NOW() - INTERVAL '2 days' + INTERVAL '1 minute'"],
    ['welcome_bonus', 50, 850, 'Welcome bonus unlocked', null, "NOW() - INTERVAL '2 days' + INTERVAL '2 minutes'"],
  ];
  for (const [kind, amount, after, note, ref, when] of mariaLedger) {
    await rawQuery(
      `INSERT INTO ledger (user_id, kind, amount, balance_after, note, ref, created_at) VALUES ($1,$2,$3,$4,$5,$6, ${when})`,
      [maria.id, kind, amount, after, note, ref]
    );
  }

  // Seed deposits
  await rawQuery(
    `INSERT INTO deposits (user_id, order_id, amount, paid_amount, channel, is_topup, status, created_at, settled_at)
     VALUES ($1, 'SEED-TOPUP-1', 1500, 1500, 'gcash', TRUE, 'credited', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days')`,
    [member.id]
  );
  await rawQuery(
    `INSERT INTO deposits (user_id, order_id, amount, paid_amount, channel, is_topup, status, created_at, settled_at)
     VALUES ($1, 'SEED-TOPUP-2', 2300, 2300, 'maya', TRUE, 'credited', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days')`,
    [maria.id]
  );

  // Positions: active_at in the past; settleUser will credit the elapsed days on first load.
  await rawQuery(
    `INSERT INTO positions (user_id, plan_id, kind, principal, plan_days, total_pct, active_at, created_at)
     VALUES ($1, 'b1', 'sprout', 300, 200, 5000, NOW() - INTERVAL '3 days', NOW() - INTERVAL '5 days')`,
    [member.id]
  );
  await rawQuery(
    `INSERT INTO positions (user_id, plan_id, kind, principal, plan_days, total_pct, active_at, created_at)
     VALUES ($1, 'b2', 'radar', 800, 200, 5400, NOW() - INTERVAL '2 days', NOW() - INTERVAL '4 days')`,
    [member.id]
  );
  await rawQuery(
    `INSERT INTO positions (user_id, plan_id, kind, principal, plan_days, total_pct, active_at, created_at)
     VALUES ($1, 'b3', 'zippy', 1500, 200, 5800, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days')`,
    [maria.id]
  );

  // Gift codes
  await rawQuery(
    `INSERT INTO gift_codes (code, amount, max_uses, note, active) VALUES
     ('WELCOME50', 50, 1000, 'Community welcome gift', TRUE),
     ('EMO2026', 100, 500, 'Launch promo', TRUE),
     ('FLEET25', 25, 250, 'Fleet booster', TRUE)
     ON CONFLICT (code) DO NOTHING`
  );

  // Notifications for demo member
  await rawQuery(
    `INSERT INTO notifications (user_id, kind, title, body, created_at) VALUES
     ($1, 'bonus', 'Welcome bonus unlocked', 'Your ₱50.00 welcome bonus has been added to your wallet.', NOW() - INTERVAL '5 days'),
     ($1, 'team', 'Team commission received', 'You earned ₱120.00 from Maria Santos''s hire.', NOW() - INTERVAL '2 days')`,
    [member.id]
  );

  // Payout wallet for demo member
  await rawQuery(
    `INSERT INTO payout_wallets (user_id, kind, channel, bank, account_number, account_name)
     VALUES ($1, 'ewallet', 'gcash', NULL, '09171234567', 'Juan Dela Cruz')`,
    [member.id]
  );

  // A paid withdrawal in history for demo member
  await rawQuery(
    `INSERT INTO withdrawals (user_id, amount, fee, net, status, channel, account_number, account_name, admin_note, created_at, settled_at)
     VALUES ($1, 100, 0, 100, 'paid', 'gcash', '09171234567', 'Juan Dela Cruz', 'Paid via GCash', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day' + INTERVAL '10 minutes')`,
    [member.id]
  );
  await rawQuery(
    `INSERT INTO ledger (user_id, kind, amount, balance_after, note, ref, created_at)
     VALUES ($1, 'withdrawal', -100, 470, 'Withdrawal to GCash', 'GCash', NOW() - INTERVAL '1 day')`,
    [member.id]
  );
  // Keep ledger/balance consistent: 570 - 100 = 470
  await rawQuery(`UPDATE users SET balance = 470 WHERE id = $1`, [member.id]);

  void admin;
  void csr;
}

async function doInit() {
  const schema = schemaSql();
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import('@neondatabase/serverless');
    state.neon = neon(url);
    state.mode = 'neon';
    const stmts = schema.split(/;\s*(?:\r?\n|$)/).map((s) => s.trim()).filter(Boolean);
    for (const stmt of stmts) {
      await state.neon.query(stmt);
    }
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = process.env.PGLITE_DIR || path.join(process.cwd(), '.data', 'pglite');
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    state.pg = new PGlite(dir);
    state.mode = 'pglite';
    await state.pg.waitReady;
    await state.pg.exec(schema);
  }
  const hasUsers = await tableExists('users');
  if (hasUsers) await runSeed();
}

export async function ensureDb() {
  if (!state.init) {
    state.init = doInit().catch((err) => {
      state.init = null;
      throw err;
    });
  }
  await state.init;
}

export async function query(text, params = []) {
  await ensureDb();
  if (state.mode === 'neon') {
    return await state.neon.query(text, params);
  }
  const res = await state.pg.query(text, params);
  return res.rows;
}

export async function one(text, params = []) {
  const rows = await query(text, params);
  return rows[0] || null;
}

export function dbMode() {
  return state.mode;
}
