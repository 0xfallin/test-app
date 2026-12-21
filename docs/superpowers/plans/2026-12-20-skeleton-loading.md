# Skeleton Loading Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every page's circular logo `PageLoader` with layout-matched, CSS-only skeleton loading in the existing warm palette, without changing any existing page UI, animations, or behavior.

**Architecture:** Add one shared skeleton stylesheet (`app/styles/skeleton.css`) plus server-safe primitives (`components/Skeleton.js`: `Skeleton`, `Sk`) and composed layout skeletons (`components/PageSkeletons.js`). Route components pick the matching skeleton for their loading branch; existing mobile skeletons (`ci-sk`, `cc-sk`, `inb-sk`, `od-sk`, `pw-sk`) and all existing animations stay untouched. No route-level `loading.js` is added (avoids changing navigation/transition behavior).

**Tech Stack:** Next.js App Router (client pages + `useApi`), React, Tailwind CSS v4, existing warm CSS tokens/palette, Playwright browser probe.

**Spec:** User request: "fix mo yung loading ng bawat page gusto ko yung skeleton loading para maganda yung ui/ux experience" + constraint "kung anong better sa performance pero walang babaguhin sa mga animations o ui".

## Global Constraints

- UI copy stays English; visual palette stays warm cream/terracotta, light and dark themes.
- Do NOT modify existing animations, transitions, page layouts, or existing mobile skeleton CSS (`ci-sk`, `cc-sk`, `inb-sk`, `od-sk`, `pw-sk`) — only loading placeholders change.
- Skeleton shimmer must be performance-first: animate only `transform`/`opacity` on a pseudo-element (no `background-position` animation, no JS timers/RAF).
- Must respect `prefers-reduced-motion: reduce` (shimmer disabled).
- No root `:has()` or `.is-scrolling` visibility hacks; no new legacy `ap-*` class tokens; only existing tokens/CSS vars/Tailwind utilities.
- Keep `/app/bots` single `.sr-ind` sliding indicator mechanics untouched; keep direct wallet purchase and top-up amount-entry behavior untouched.
- Every new skeleton root exposes `data-skeleton="true"`, `role="status"`, `aria-busy="true"`, `aria-live="polite"`, and an `sr-only` label.
- Auth routes (`/login`, `/signup`, `/forgot-password`) and `/admin/password` render static forms with no data loading — no skeleton added there.
- Progress ledger must be updated in `/tmp/opencode/parity/notes/PROGRESS.md`; do not re-run passing checks unless source changes affect them.

## Review Focus

- Slow API responses on every `/app/*` route (desktop + mobile) show a skeleton matching the page, never the old logo `PageLoader`.
- Fast responses / cached data must not flicker broken layout or remove `aria-busy` incorrectly; skeletons unmount as soon as data renders.
- Dark theme and mobile breakpoint skeleton colors/widths must stay readable and not overflow horizontally.
- Reduced-motion users get static (non-shimmering) skeleton blocks.
- Existing loading placeholders in mobile check-in/capsules/notifications/top-up/withdraw/payout/history and position detail keep their current animation/UI.

---

### Task 1: Skeleton foundation (CSS + primitives)

**Files:**
- Create: `app/styles/skeleton.css`
- Modify: `app/layout.js` (add `import './styles/skeleton.css';` after `mobile-art.css`)
- Create: `components/Skeleton.js`
- Test: `npx next build` (compile check) + later browser probe in Task 5

**Interfaces:**
- Produces:
  - CSS classes `.skl` (skeleton block with transform shimmer), `.skl-circle` (`border-radius: 50%`), `@keyframes skl-sweep`.
  - `Sk({ as = 'div', circle = false, className = '', style })` renders `<Tag className="skl[...]" aria-hidden="true" />`.
  - `Skeleton({ label = 'Loading…', className = '', children })` renders `<div className="skl-root ..." role="status" aria-busy="true" aria-live="polite" data-skeleton="true"><span className="sr-only">{label}</span>{children}</div>`.

- [ ] **Step 1: Create `app/styles/skeleton.css`** with warm light tokens `--sk-base:#F1E4DA; --sk-hi:#FBF3EC;` on `:root`, dark overrides `--sk-base:#3A271C; --sk-hi:#4C3324;` on `:root[data-theme="dark"], .etx-orig[data-theme="dark"]`. `.skl` is `position:relative; overflow:hidden; display:block; border-radius:10px; background:var(--sk-base);`. `.skl::after` is an inset overlay with `transform: translate3d(-100%,0,0)`, warm highlight gradient (transparent → `var(--sk-hi)` → transparent), `animation: skl-sweep 1.25s linear infinite; pointer-events:none;`. `@keyframes skl-sweep { 100% { transform: translate3d(100%,0,0); } }`. Under `@media (prefers-reduced-motion: reduce)` set `.skl::after { animation: none; opacity: .5; transform: none; }`.

- [ ] **Step 2: Import CSS in `app/layout.js`** by adding `import './styles/skeleton.css';` after `import './styles/mobile-art.css';`.

- [ ] **Step 3: Create `components/Skeleton.js`** exporting `Sk` and `Skeleton` exactly as specified in Interfaces (no hooks, no `'use client'`, safe to import from client and server components). `Sk` must merge `className` (Tailwind sizing utilities expected from callers) and mark `aria-hidden="true"`. Do not use `will-change` or JS.

- [ ] **Step 4: Compile check**

Run: `npx next build`
Expected: build exits 0 with no CSS/import errors.

### Task 2: Composed page skeletons

**Files:**
- Create: `components/PageSkeletons.js`
- Test: compile via `npx next build` after wiring (Task 3) + browser probe (Task 5)

**Interfaces:**
- Consumes: `Skeleton`, `Sk` from `components/Skeleton.js`.
- Produces (all pure/server-safe, no hooks, English `label`s):
  - `HomeSkeleton()` — label "Waking up your fleet…"
  - `BotsSkeleton()` — label "Waking up the showroom…"
  - `BotDetailSkeleton()` — label "Polishing the robot…"
  - `PositionsSkeleton()` — label "Checking on your robots…"
  - `TopupSkeleton()` — label "Opening the cashier…"
  - `WithdrawSkeleton()` — label "Opening withdrawals…"
  - `HistorySkeleton()` — label "Loading withdrawal history…"
  - `CheckinSkeletonPage()` — label "Checking your streak…"
  - `CapsulesSkeletonPage()` — label "Warming up the capsule machine…"
  - `ReferralSkeleton()` — label "Loading your team…"
  - `GiftCodeSkeleton()` — label "Opening gift codes…"
  - `NotificationsSkeleton()` — label "Loading notifications…"
  - `ActivitySkeleton()` — label "Loading your activity…"
  - `PayoutSkeleton()` — label "Loading payout wallets…"
  - `SupportThreadSkeleton()` and `SupportSkeleton()` — labels "Opening support chat…" / "Loading chat…"
  - `AccountSkeleton()` — label "Loading your account…"
  - `FormSkeleton({ label = 'Loading settings…' })` — generic account/security/profile/email form skeleton
  - `AdminSkeleton()` — label "Loading admin panel…"

- [ ] **Step 1: Build shared internal helpers** inside `PageSkeletons.js`: `HeadSk({ actions = true })` (page-head eyebrow/title/sub bars + 1–2 pill action bars), `CardSk({ className = '', children })` (warm bordered card using existing `var(--ap-card-bg)`, `border-line`, `rounded-[var(--ap-r)]`, `shadow-[var(--ap-shadow-sm)]` classes), `RowsSk({ count = 4, icon = true })` (icon block + two text lines per row), `StatsSk({ count = 4 })` (icon square + label/value lines in responsive grid `grid-cols-4 max-[860px]:grid-cols-2 gap-[10px]`). Keep markup minimal; no inline animation/timers.

- [ ] **Step 2: Implement route skeletons matching existing page containers** with Tailwind sizing utilities on `<Sk>`:
  - `HomeSkeleton`: root `<Skeleton className="dash grid gap-[14px]">`; greeting/eyebrow bar, large wallet card (~150px) with amount bar + two pill buttons, 2-column quick cards, 4-tile grid, 3–4 list rows.
  - `BotsSkeleton`: root `<Skeleton className="dash grid gap-[12px]">`; showroom head bars (eyebrow, title, subtitle, fleet pill on the right), sticky bar with 3–4 chip pills, tier heading + 2–3 plan cards (`h-[330px] rounded-[24px]`) each with robot circle, title bar, stats row and CTA pill; responsive 2 columns on wide desktop.
  - `BotDetailSkeleton`: root `<Skeleton className="grid gap-[14px]">`; head row; hero split `grid gap-4 min-[1024px]:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]`: left hero card with large robot circle + 3 lines, right card with 4 spec rows; below calculator card with input bar, preset pills, summary rows, CTA pill.
  - `PositionsSkeleton`: root `<Skeleton className="grid gap-[14px]">`; head with action pill, 4 stat cards, filter row with 4 pills, cards grid `grid-cols-1 min-[720px]:grid-cols-2 gap-[14px]` of 4 position cards (robot circle, title lines, progress bar, 3 metric rows).
  - `TopupSkeleton`: root `<Skeleton className="grid gap-[14px]">`; head; `grid gap-4 min-[960px]:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]`: left amount card (label + large amount bar + grid of 12 keypad squares), right summary card (title bar, 4 rows, big total bar, CTA pill).
  - `WithdrawSkeleton`: like `TopupSkeleton` but with wallet row, payout-method tile, amount card/keypad, summary card with min/max rows and CTA pill.
  - `HistorySkeleton`: root `<Skeleton className="grid gap-[14px]">`; head; segmented pill row; 4 cards each with top row (42px icon circle, two lines, amount bar) + middle block (`h-[70px]`) + footer bar.
  - `CheckinSkeletonPage`: root `<Skeleton className="grid gap-[14px]">`; head; `grid gap-4 min-[1024px]:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)]`: left hero card (~220px), streak card with 7 day tiles grid, CTA pill; right history card with 5 rows.
  - `CapsulesSkeletonPage`: root `<Skeleton className="grid gap-[14px]">`; head; 2-column grid: left machine card (~360px) + CTA pill, right 2 info cards (~180px each).
  - `ReferralSkeleton`: root `<Skeleton className="grid gap-[14px]">`; head with 2 pills; hero card with eyebrow/title lines, code box + copy pill, link input + button; 3 stat cards; team list card with 4 rows.
  - `GiftCodeSkeleton`: root `<Skeleton className="grid gap-[14px]">`; head; 2-column grid: left main card with robot circle, 8 code box squares row, label/input bar + CTA; right column wallet card and info card with rows.
  - `NotificationsSkeleton`: root `<Skeleton className="grid gap-[14px]">`; head with 2 pills; overview hero card (~150px) with big number bar/illustration circle; list card with 5 rows (icon square + title/sub lines + chip pill).
  - `ActivitySkeleton`: root `<Skeleton className="grid gap-[14px]">`; head with pill + refresh pill; 4 stat cards; dark chart card (`h-[160px] rounded-[22px]`) with header lines and 12 vertical bars; tab/search row; list card with 6 rows.
  - `PayoutSkeleton`: root `<Skeleton className="grid gap-[14px]">`; head; 2-column grid: left form card (field labels, input bars, wallet kind pills, CTA), right list card with 3 wallet cards (~120px each).
  - `SupportThreadSkeleton`: root `<Skeleton className="grid gap-[10px]">`; 4 alternating chat bubble rows (circle + rounded bubble ~60–75% width, max-w-[420px], `justify-self-start`/`end`) and input bar row (`h-[52px] rounded-[18px]`). `SupportSkeleton`: head + chat card wrapper containing `<SupportThreadSkeleton />`.
  - `AccountSkeleton`: root `<Skeleton className="grid gap-[14px]">`; head with pill; profile hero card (72px avatar circle, name/phone lines, chips, two buttons, balance area); 2-column grid: security rows card + licence/membership card (~200px).
  - `FormSkeleton`: head bar + back pill; 2-column grid (`min-[1024px]:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]`): left form card with 2–3 field label + `h-[46px]` input bars + button pills; right info card with 3 icon rows and a second info card.
  - `AdminSkeleton`: root `<Skeleton className="w-full max-w-[1180px] mx-auto grid gap-[14px] p-6">`; admin header bar + pill buttons, 4 stat cards, 2-column card/table rows.

- [ ] **Step 3: Compile check**

Run: `npx next build`
Expected: build exits 0.

### Task 3: Wire desktop pages, Suspense fallbacks, and admin

**Files (modify):**
- `app/app/page.js` → `HomeSkeleton`
- `app/app/bots/page.js` → `BotsSkeleton`
- `app/app/bots/[kind]/page.js` → `BotDetailSkeleton` (branch on existing `isMobile` if already called before early return; mobile wrapped in `.dash`, desktop plain)
- `app/app/positions/page.js` → `PositionsSkeleton` (branch on existing `isMobile`)
- `app/app/topup/page.js` → `TopupSkeleton` for desktop loading return and Suspense fallback (mobile fallback wrapped in `.dash`)
- `app/app/withdraw/page.js` → `WithdrawSkeleton`
- `app/app/withdraw/history/page.js` → `HistorySkeleton`
- `app/app/checkin/page.js` → `CheckinSkeletonPage`
- `app/app/capsules/page.js` → `CapsulesSkeletonPage`
- `app/app/referral/page.js` → `ReferralSkeleton`
- `app/app/giftcode/page.js` → `GiftCodeSkeleton`
- `app/app/notifications/page.js` → `NotificationsSkeleton`
- `app/app/activity/page.js` → `ActivitySkeleton` (loading return + Suspense fallback)
- `app/app/payout/page.js` → `PayoutSkeleton`
- `app/app/support/page.js` → `SupportSkeleton`
- `app/app/account/page.js` → `AccountSkeleton`
- `app/app/account/email/page.js` → `FormSkeleton` label "Loading recovery settings…"
- `app/app/account/password/page.js` → `FormSkeleton` label "Loading security settings…" (loading branch inside card container + Suspense fallback)
- `app/app/account/profile/page.js` → `FormSkeleton` label "Loading your profile…"
- `app/admin/AdminClient.js` → `AdminSkeleton` (replace PageLoader inside existing root/BOOT wrappers)

**Interfaces:**
- Consumes: exports from Task 2; existing `useApi` loading/error/data semantics unchanged.

- [ ] **Step 1: Replace each `PageLoader` return in the listed desktop/page files** with the corresponding imported skeleton component, preserving existing `loading && !data` / `error && !data` / `!data` ordering and `ErrorBox` retry behavior. Remove unused `PageLoader` imports from those files only where no longer referenced.
- [ ] **Step 2: Replace Suspense fallbacks** in `app/app/topup/page.js`, `app/app/activity/page.js`, `app/app/account/password/page.js` with the same skeleton components (never `PageLoader`). For `topup`/`activity` use existing `isMobile` in that wrapper to decide whether to add `.dash` wrapper around skeleton.
- [ ] **Step 3: Admin boot skeleton**: in `app/admin/AdminClient.js`, keep `ADMIN_ROOT` wrapper and replace `<div className={BOOT}><PageLoader label="Loading admin panel…" /></div>` with `<div className={BOOT}><AdminSkeleton /></div>` (or skeleton directly if BOOT centering distorts width; remove BOOT centering for skeleton only).
- [ ] **Step 4: Verify no non-mobile `PageLoader` usage remains**

Run: `grep -rn "PageLoader" app/app app/admin --include=*.js`
Expected: no matches (or only unrelated comments).

### Task 4: Wire mobile components and support loading

**Files (modify):**
- `components/mobile/ReferralMobile.js` → `ReferralSkeleton` inside `<div className="dash">`
- `components/mobile/ActivityMobile.js` → `ActivitySkeleton` inside `<div className="dash">`
- `components/mobile/AccountMobile.js` → `AccountSkeleton` inside `<div className="dash">`
- `components/mobile/AccountPasswordMobile.js` → `FormSkeleton` label "Loading security settings…" wrapped matching page padding
- `components/mobile/AccountProfileMobile.js` → `FormSkeleton` label "Loading your profile…" wrapped matching page padding
- `components/mobile/SupportMobile.js` → replace empty `<div className={LIST} aria-busy="true" />` loading block with `<SupportThreadSkeleton />` (inside the existing page structure, no header change)

**Interfaces:**
- Consumes: `SupportThreadSkeleton`, `ReferralSkeleton`, `ActivitySkeleton`, `AccountSkeleton`, `FormSkeleton` from `components/PageSkeletons.js`.

- [ ] **Step 1: Replace each `PageLoader` early return** in the listed mobile components with the matching skeleton, keeping the existing `loading && !data` / `error && !data` / `!data` flow. Wrap in `<div className="dash">` (or existing wrapper class) only where needed to preserve page horizontal padding; do not add new wrapper padding that changes loaded UI.
- [ ] **Step 2: SupportMobile loading** — render `SupportThreadSkeleton` in the `effectiveMode === 'loading'` branch instead of an empty list; keep `aria-busy` status from `Skeleton`.
- [ ] **Step 3: Leave existing skeleton implementations untouched** (`OdSkeleton` in positions detail, `NotificationsMobile` `inb-sk`, `CapsulesMobile` `cc-sk`, `CheckinMobile` `ci-sk`, `TopupMobile`/`WithdrawMobile`/`WithdrawHistoryMobile`/`PayoutMobile` `pw-sk`). No changes to their CSS/animations.
- [ ] **Step 4: Verify no mobile `PageLoader` usage remains**

Run: `grep -rn "PageLoader" components/mobile --include=*.js`
Expected: no matches.

### Task 5: Browser probe + regressions + ledger

**Files:**
- Create: `/tmp/opencode/probe-skeletons.mjs`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`

- [ ] **Step 1: Write Playwright probe** reusing login helpers/pattern from `/tmp/opencode/final-smoke.mjs` (dev server `http://localhost:3000`, test account `9170000002` / `Member@12345`, Playwright `/root/.9router/runtime/node_modules/playwright-core/index.mjs`, Chrome `/tmp/opencode/chrome-linux-arm64/chrome`, args `['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']`). Probe must:
  - Delay API responses (e.g., `page.route('**/api/**', ...)` with a 900ms delay before `route.continue()`) so skeletons are observable.
  - For desktop viewport (1280×900) and mobile viewport (390×844), visit routes and assert a visible `[data-skeleton="true"]` or existing skeleton (`[aria-busy="true"]` with `.ci-sk/.cc-sk/.inb-sk/.od-sk/.pw-sk`) appears, and that the old logo loader (`.ap-loader`/PageLoader) is not present. Cover: `/app`, `/app/bots`, `/app/bots/<kind>` (kind taken from `/api/bots` first plan), `/app/positions`, `/app/positions/<id>` (first position id, desktop; mobile too), `/app/activity`, `/app/referral`, `/app/checkin`, `/app/capsules`, `/app/giftcode`, `/app/topup`, `/app/withdraw`, `/app/withdraw/history`, `/app/payout`, `/app/notifications`, `/app/support`, `/app/account`, `/app/account/password`, `/app/account/profile`, `/app/account/email` (check mobile email route only if it renders same form), `/app/download` (no data loader expected; ensure no crash).
  - Ensure after data resolves, `[data-skeleton="true"]` is gone and page content rendered without unexpected console errors.
  - Reduced motion check: `page.emulateMedia({ reducedMotion: 'reduce' })`, open one delayed route, assert computed `animationName` of `.skl::after` is `'none'`.
  - Assert only the warm palette: no horizontal overflow on mobile skeleton routes (`document.documentElement.scrollWidth <= window.innerWidth + 1`).
- [ ] **Step 2: Run skeleton probe**

Run: `node --env-file=.env.local /tmp/opencode/probe-skeletons.mjs`
Expected output: `SKELETON PROBE OK` with zero failures/unexpected console errors.

- [ ] **Step 3: Run regression probes and unit tests (once each, sequential if needed for browser stability)**

Run: `node --env-file=.env.local /tmp/opencode/probe-activation.mjs`, `/tmp/opencode/probe-detail-topup.mjs`, `/tmp/opencode/verify-bots.mjs`, `/tmp/opencode/probe-tabs.mjs`, `/tmp/opencode/probe-original.mjs`, `/tmp/opencode/probe-sheet2.mjs`, `/tmp/opencode/final-smoke.mjs`, `node --test tests/`.
Expected: all probes print OK/VERIFY OK; tests `5 pass 0 fail`.

- [ ] **Step 4: Production build**

Run: `npx next build`
Expected: exit 0, all routes compiled.

- [ ] **Step 5: Update progress ledger** `/tmp/opencode/parity/notes/PROGRESS.md` with one line per completed task and exact evidence commands/results. If a regression occurs, record blocker, apply smallest fix, re-run only affected checks.
