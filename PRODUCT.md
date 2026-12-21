# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: Filipino smartphone users (PH), usually on mobile data, topping up small amounts to "hire" robot plans and collect daily payouts they withdraw to an e-wallet. They are motivated by a visible daily return, a growing fleet, and referral income, and they check the app repeatedly through the day.

Secondary: staff who run the operation — `admin` (full console, settings, audit) and `csr` (member support, deposits, withdrawals). Staff sign in through the same login and land in the admin console, with a forced password change on first login.

## Product Purpose

EmotradeX lets a member hire robot plans ("a fleet") with a peso top-up, earn daily payouts over a 200-day plan term, and withdraw to GCash, Maya or GoTyme. Success means an active fleet, a payout collected every day, withdrawals that arrive, and members who keep coming back through referral and daily habit loops.

## Positioning

The earning mechanism is presented as a fleet of named robot companions — eight characters from Sprout to Admiral, each with a personality, tier and animation — sitting on top of simulated bot trading strategies. Competitors can copy a daily-return number; the position here is the robot cast plus a peso-native, mobile-only product whose only rails are three Philippine e-wallets. The robots are the explanation layer for the money: you don't read a strategy, you watch a robot work.

## Operating Context

- Mobile browser and installed PWA (manifest, Apple web clip, APK install route); one-handed use, small screens, light and dark themes.
- Currency is Philippine pesos (₱) throughout; amounts, minimums and balances are peso-denominated.
- Money moves by member top-up (deposit) into a position, daily earnings credited to balance, and withdrawal requests paid out to a saved e-wallet.
- Members recruit through a referral code/downline; staff answer them through in-app support threads and notifications.
- Staff work from a console: overview, members, deposits, withdrawals, gift codes, support, audit log, settings.

## Capabilities and Constraints

- Auth: phone number (10-digit PH mobile, e.g. 9171234567) + password; signup, login, logout, forgot password, session cookie; first-login forced password change for staff.
- Plan catalog (8 robots, `lib/catalog.js`): Sprout, Radar, Zippy, Forge, Volt, Nova, Titan, Admiral; tiers Starter/Advanced/Premium; 200-day term each; minimum hire ₱300 → ₱20,000 by level; maximum ₱500,000; per-plan `total_pct` 5,000–8,000.
- ₱50 welcome bonus, unlocked when the member owns a robot.
- Positions and daily earnings, a peso ledger, deposits, withdrawals, and saved payout wallets (GCash, Maya, GoTyme only).
- Retention mechanics: referral commissions, daily check-in, gift codes, capsule spins, leaderboard, team goals, notifications.
- Roles: `member`, `admin`, `csr`; admin actions are written to an audit log; site config is staff-editable.
- Data layer: PostgreSQL (Neon serverless in deployment, PGlite for local dev) with a checked-in schema; Next.js App Router, React 19, Tailwind 4, motion.
- Undecided: the regulatory/licensing posture, and whether the advertised `total_pct` figures are final or illustrative. English-only copy today (the copy map has a single `en` locale).

## Brand Commitments

- Name: **EmotradeX**.
- Voice: warm, playful, robot-companion. Headline voice is "Meet your robots"; the greeter robot is Nova. Copy talks to the member as a fleet owner, not an investor.
- The ₱50 welcome bonus and the eight robot names/characters are fixed brand assets.
- `design.md` at the project root records a Claude.com-style visual system (cream canvas, coral, Copernicus serif) that does not match the shipped app. Treat it as reference material, not as product truth.

## Evidence on Hand

- Plan data, names, tiers and amounts: `lib/catalog.js`.
- Domain model and roles: `lib/schema.sql`, `lib/finance.js`, `lib/auth.js`.
- Shipped member routes: `app/app/*` (bots, positions, topup, withdraw, payout, referral, checkin, giftcode, capsules, activity, notifications, support, account, download).
- Shipped staff console: `app/admin/*` with tabs for overview, members, deposits, withdrawals, gift codes, support, audit and settings.
- Robot illustration system: `components/robotCanvas`, `components/robotSvg.js`, `components/Robot.js`.
- Tests: `tests/`.
- Absent: no marketing site, no testimonials, no press, no published pricing page, no verified payout performance data. Do not fabricate any of these.

## Product Principles

1. The robot is the explanation. Earnings, plans and progress are told through the fleet, not through trading jargon.
2. Every peso is traceable. Any balance a member sees must map to a ledger entry, a position, or a withdrawal — and staff can audit it.
3. Peso-native and thumb-first. One hand, small screen, e-wallet rails; never desktop-first layouts or dollar assumptions.
4. Reward the daily habit. Check-in, daily payout, referral and leaderboard exist to bring the member back tomorrow.
5. Staff can answer anything from one console. Support, deposits, withdrawals and settings belong in the same place, with an audit trail.
