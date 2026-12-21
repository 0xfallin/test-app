# Mobile Tailwind Conversion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert all mobile shell and `components/mobile/*` styling from legacy `app/styles/mobile.css` to Tailwind v4 utilities and delete `mobile.css` (keeping at most a small approved art-only CSS remainder).

**Architecture:** Staged page-by-page conversion. Capture deterministic mobile computed-style parity baselines and screenshots first, then convert shared shell/art and page components in batches. Tailwind utilities reference existing `--ap-*` design tokens; dynamic state classes become conditional utility strings via `cn`; SVG art uses Tailwind/arbitrary variants with a small `app/styles/mobile-art.css` allowed only for irreducible art. `mobile.css` is deleted in the final cleanup task.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS v4, Playwright (`playwright-core` via `/root/.9router/runtime/node_modules/playwright-core/index.mjs`), Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-19-mobile-tailwind-conversion-design.md`

## Global Constraints

- No visual redesign, copy changes, feature changes, or backend/API changes.
- Tailwind v4 utilities/arbitrary values reference `--ap-*` tokens; use `!` suffix for important, `dark:` for dark variant, `rounded-[var(--ap-r)]`-style arbitrary tokens; compose conditional classes with `cn` from `lib/utils.js`.
- Workspace is not a git repo; never use `git`. Back up touched files to `/tmp/opencode/backup-mobile-<batch>-<timestamp>/` before edits. Keep throwaway tooling under `/tmp/opencode/tools/`; add no repo dependencies.
- Follow `AGENTS.md` loop-prevention rules: maintain `/tmp/opencode/parity/notes/PROGRESS.md`; batch reads/edits; run each named verification once per batch; do not repeat identical failing commands.
- Do not reset the dev database, freeze system time, or mutate user state in tests (capsule spins, check-ins, withdrawals). Backend/API routes stay untouched.
- Approved fallback: a small scoped `app/styles/mobile-art.css` may hold irreducible SVG scene art; `app/styles/mobile.css` must still be deleted and zero legacy UI/layout rules may remain.
- Existing `node --test tests/` must remain 5 pass / 0 fail after every batch.
- Next.js 16: read relevant `node_modules/next/dist/docs/` guides before using any Next-specific API; no Next API changes are expected.

## Review Focus

1. **Dynamic state variants missing or stale:** conditional classes such as `fl-card ${st}`, `av-chip s-${id}`, `an-dl-*`, `open`/`done`/`lit`/`show` must all map to utilities in every reachable state; each task's interaction probe exercises stateful controls without mutating data.
2. **Pseudo-elements / layered SVG art lost:** `::before`/`::after` glows, rings, ribbons, and absolute SVG layers must keep computed pseudo styles and screenshot parity; harness snapshots `::before`/`::after` properties and keeps masked screenshots.
3. **Dark theme regressions:** `[data-theme=dark]` overrides in mobile CSS must become `dark:`/`data-[theme=dark]:` utilities; every batch runs `--dark` checks on its routes.
4. **Responsive breakpoint drift:** legacy `@media` rules at small widths must remain equivalent; every batch checks 390×844 primary plus 360×800 and 430×932 no-overflow/computed parity.
5. **Animation keyframes renamed/dropped:** animations must keep exact names and run; harness compares observed `getAnimations()` names against the baseline and confirms each name exists in served CSS.

---

### Task 1: Mobile parity harness + SupportMobile pilot

**Files:**
- Create: `/tmp/opencode/tools/mobile-parity.mjs`
- Create: `/tmp/opencode/tools/mobile-legacy-scan.mjs`
- Modify: `components/mobile/SupportMobile.js`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app/support`

**Interfaces:**
- `mobile-parity.mjs --baseline --routes <csv>` captures baseline; `--check --routes <csv>` compares. Optional `--dark`, `--widths 390,360,430`, `--label <name>`. Output directory `/tmp/opencode/parity/mobile/`; exit 0 on pass.
- Harness logs in with `9170000001 / Admin@12345`, seeds `bota-theme` dark when `--dark`, waits for `networkidle` + quiescence, and for each route records: HTTP status, console/page errors, document overflow, visible-element computed styles (structural nth-child paths, max 160 visible elements; props: display, position, width, height, margin, padding, gap, gridTemplateColumns, flexDirection, alignItems, justifyContent, fontSize, fontWeight, lineHeight, letterSpacing, color, backgroundColor, backgroundImage, border, borderRadius, boxShadow, overflow; pseudo `::before`/`::after` content/position/background/opacity/transform), and animation names. Baseline JSON at `/tmp/opencode/parity/mobile/baseline/styles.json`; screenshots at `/tmp/opencode/parity/mobile/<label>/<route>.png` (for human review; masked dynamic regions acceptable).
- Compare gate: status 200, 0 errors, no overflow, same computed values within 1px/identical normalized colors, same animation-name set; reports first diffs with paths/properties.
- Interaction probes: a `PROBES` map keyed by route performs only local, non-mutating UI actions (open/close panels, switch tabs/chips, pick local options) and snapshots computed styles after each action; never submit forms or call mutating APIs. Each task adds probes for its own routes as listed in its Verify step; shell default probe opens/closes the mobile menu.
- `mobile-legacy-scan.mjs <file...>` prints class tokens in files that are defined in `app/styles/mobile.css` (and not in the art allowlist), exits 1 if any remain.

- [ ] **Step 1: Write the parity harness and legacy scanner, capture all-routes baseline**

  Implement both scripts with the interface above. Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --baseline --routes /app,/app/bots,/app/bots/sprout,/app/positions,/app/activity,/app/checkin,/app/capsules,/app/referral,/app/giftcode,/app/topup,/app/withdraw,/app/withdraw/history,/app/payout,/app/notifications,/app/support,/app/download,/app/account,/app/account/email,/app/account/profile,/app/account/password`
  Expected: baseline JSON + screenshots created for all 20 routes at 390×844, zero harness errors.

- [ ] **Step 2: Back up SupportMobile**

  `mkdir -p /tmp/opencode/backup-mobile-task1 && cp components/mobile/SupportMobile.js /tmp/opencode/backup-mobile-task1/`

- [ ] **Step 3: Convert `SupportMobile.js` to Tailwind**

  Replace legacy `sc-*` classes with Tailwind v4 utility strings referencing `--ap-*` tokens; mirror existing `app/styles/mobile.css` declarations for `.etx-orig .sc-*` (layout, colors, borders, radius, shadows, gradients, media queries, `::before`/`::after` via `before:`/`after:`/`[&...]`), keep markup/behavior/copy unchanged. Use `cn` for dynamic classes. Target: `node /tmp/opencode/tools/mobile-legacy-scan.mjs components/mobile/SupportMobile.js` exits 0.

- [ ] **Step 4: Verify SupportMobile parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/support --label support-pilot`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/support --dark --label support-pilot-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/support --widths 360,430 --label support-pilot-wide`
  `node --test tests/`
  Expected: 0 parity diffs, 0 errors/overflow, light/dark/wide pass; Support help panel open/close probe passes without sending chat; tests 5 pass 0 fail.

- [ ] **Step 5: Record result**

  Append batch/ledger entry to `/tmp/opencode/parity/notes/PROGRESS.md` with command results and screenshot paths. No commit (not a git repo).

---

### Task 2: Mobile shell + `shellArt.js`

**Files:**
- Modify: `components/AppShell.js` (mobile `isMobile` branches and mobile-only helpers/constants)
- Modify: `components/mobile/shellArt.js` (if markup classes are style-driving)
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: all 20 routes from Task 1 (shell appears on every route)

**Interfaces:**
- Consumes Task 1 harness/scanner.
- Produces converted mobile shell; desktop branch (`line ~645` Tailwind shell) untouched; `.etx-orig` wrapper stays while any art CSS is scoped to it.

- [ ] **Step 1: Back up shell files**

  `mkdir -p /tmp/opencode/backup-mobile-task2 && cp components/AppShell.js components/mobile/shellArt.js /tmp/opencode/backup-mobile-task2/`

- [ ] **Step 2: Convert mobile shell to Tailwind**

  Convert `.an-*` navigation/topbar/panel/brand/burger, mobile chat/dock/banner/toast hooks, and any shell classes defined in `mobile.css` in the `isMobile` branches to Tailwind utilities matching existing declarations (including `an-open` state and mobile media/scroll-lock layout). Remove obsolete mobile shell class tokens from JSX; keep semantic `aria-*`, data attributes, labels, and handlers unchanged. Update `shellArt.js` only for classes styled by `mobile.css`. Target: scanner reports 0 legacy classes in `AppShell.js` and `shellArt.js` (excluding art-only fallback classes explicitly allowlisted in the scanner when justified).

- [ ] **Step 3: Verify shell parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app,/app/account,/app/download,/app/support --label shell-mobile`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app --dark --label shell-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app --widths 360,430 --label shell-wide`
  `node --test tests/`
  Expected: 0 parity diffs/errors/overflow; shell nav open/close probe passes; tests pass.

- [ ] **Step 4: Record result**

  Append ledger entry with results and screenshot paths.

---

### Task 3: Shared mobile art/shared helpers (`msvgs.js`, `NotificationArt.js`, `capsuleMachine.js`, `payoutShared.js`)

**Files:**
- Modify: `components/mobile/msvgs.js`
- Modify: `components/mobile/NotificationArt.js`
- Modify: `components/mobile/capsuleMachine.js`
- Modify: `components/mobile/payoutShared.js`
- Create (only if needed): `app/styles/mobile-art.css`
- Modify: `app/layout.js` or `app/globals.css` (import `mobile-art.css` if created)
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app`, `/app/account`, `/app/notifications`, `/app/capsules`, `/app/payout`, `/app/withdraw/history`

**Interfaces:**
- Consumes Task 1 harness/scanner.
- Produces Tailwind-converted shared markup for `msvgs`, `NotificationArt`, `capsuleMachine`, `payoutShared`; any irreducible SVG scene rules are copied verbatim (warm palette already applied) into `app/styles/mobile-art.css`, scoped under `.etx-orig`, with a list of retained selectors recorded in the ledger. Do not change SVG geometry or animation names.

- [ ] **Step 1: Back up shared files**

  `mkdir -p /tmp/opencode/backup-mobile-task3 && cp components/mobile/msvgs.js components/mobile/NotificationArt.js components/mobile/capsuleMachine.js components/mobile/payoutShared.js /tmp/opencode/backup-mobile-task3/`

- [ ] **Step 2: Convert shared markup and shared UI classes**

  Convert layout/typography/colors in `payoutShared.js` and `NotificationArt.js` (notification icon/art containers) to Tailwind utilities. In `msvgs.js` and `capsuleMachine.js`, convert style-driving class attributes in HTML/SVG strings to Tailwind utilities/arbitrary descendants (`[&_.x]:...`) wherever practical; keep animation keyframe references intact. For irreducible complex scene selectors, extract only those rules from the current (already pruned) `mobile.css` into `app/styles/mobile-art.css`; remove their unused copies in final Task 11. Update scanner allowlist with only classes genuinely left in `mobile-art.css` for these files.

- [ ] **Step 3: Verify shared art/UI parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app,/app/account,/app/notifications,/app/capsules,/app/payout,/app/withdraw/history --label shared-art`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/capsules --dark --label shared-art-dark`
  `node /tmp/opencode/tools/mobile-legacy-scan.mjs components/mobile/payoutShared.js components/mobile/NotificationArt.js components/mobile/capsuleMachine.js components/mobile/msvgs.js`
  `node --test tests/`
  Expected: 0 parity diffs, errors, overflow; scanner exits 0; tests pass. If `mobile-art.css` exists, record exact retained selector count.

- [ ] **Step 4: Record result**

  Append ledger entry (including art remainder size/selectors if any).

---

### Task 4: Account group (`AccountMobile`, `AccountProfileMobile`, `AccountPasswordMobile`)

**Files:**
- Modify: `components/mobile/AccountMobile.js`
- Modify: `components/mobile/AccountProfileMobile.js`
- Modify: `components/mobile/AccountPasswordMobile.js`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app/account`, `/app/account/profile`, `/app/account/password`

**Interfaces:**
- Consumes Task 1 harness/scanner, Task 2 shell.
- Produces converted `me-*`, `acc-*`, `acc-meter` markup including dynamic states (`spin`, `on`, tabs/forms).

- [ ] **Step 1: Back up account mobile files**

  `mkdir -p /tmp/opencode/backup-mobile-task4 && cp components/mobile/AccountMobile.js components/mobile/AccountProfileMobile.js components/mobile/AccountPasswordMobile.js /tmp/opencode/backup-mobile-task4/`

- [ ] **Step 2: Convert the three account components to Tailwind**

  Map every `.etx-orig .me-*`/`.acc-*` declaration including gradients, pseudo-elements, active/disabled/selected states, and responsive overrides to Tailwind utilities; keep `me-lic` card tilt/state animations names/keyframes intact; keep conditional dynamics via `cn`. Target scanner 0 legacy classes for all three files.

- [ ] **Step 3: Verify account group parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/account,/app/account/profile,/app/account/password --label account-group`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/account/profile --dark --label account-group-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/account --widths 360,430 --label account-group-wide`
  `node --test tests/`
  Expected: 0 diffs/errors/overflow; account profile avatar picker open/close + option select probes and password visibility toggle probe pass; tests 5 pass.

- [ ] **Step 4: Record result**

  Append ledger entry.

---

### Task 5: Activity, Notifications, WithdrawHistory

**Files:**
- Modify: `components/mobile/ActivityMobile.js`
- Modify: `components/mobile/NotificationsMobile.js`
- Modify: `components/mobile/WithdrawHistoryMobile.js`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app/activity`, `/app/notifications`, `/app/withdraw/history`

**Interfaces:**
- Consumes Tasks 1–3.
- Produces converted `av-*`, `inb-*`, `wh-*` markup; preserve dynamic bucket classes (`s-${id}`, active/selected), expandable history cards, and notification SVG art references.

- [ ] **Step 1: Back up files**

  `mkdir -p /tmp/opencode/backup-mobile-task5 && cp components/mobile/ActivityMobile.js components/mobile/NotificationsMobile.js components/mobile/WithdrawHistoryMobile.js /tmp/opencode/backup-mobile-task5/`

- [ ] **Step 2: Convert the three components**

  Replace legacy classes with Tailwind utilities preserving all breakpoints, pseudo-elements, state variants, chart/category colors, and animations. Keep expand/collapse behavior and accessible attributes. Target scanner 0 legacy classes in all three (art classes explicitly allowlisted only if owned by `mobile-art.css`).

- [ ] **Step 3: Verify parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/activity,/app/notifications,/app/withdraw/history --label activity-notes-history`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/withdraw/history --dark --label activity-notes-history-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/activity --widths 360,430 --label activity-notes-history-wide`
  `node --test tests/`
  Expected: 0 diffs/errors/overflow; Activity category/chart-series/range switches, Notifications category chips (no mark-read), and WithdrawHistory row expand/collapse probes pass.

- [ ] **Step 4: Record result**

  Append ledger entry.

---

### Task 6: Wallet group (`TopupMobile`, `WithdrawMobile`, `PayoutMobile`)

**Files:**
- Modify: `components/mobile/TopupMobile.js`
- Modify: `components/mobile/WithdrawMobile.js`
- Modify: `components/mobile/PayoutMobile.js`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app/topup`, `/app/withdraw`, `/app/payout`

**Interfaces:**
- Consumes Tasks 1–3 (`payoutShared` already converted).
- Produces converted `tu-*`, `wd-*`, `pw-*` markup including keypads, sheets, bank pickers, saved toast, success/error states.

- [ ] **Step 1: Back up files**

  `mkdir -p /tmp/opencode/backup-mobile-task6 && cp components/mobile/TopupMobile.js components/mobile/WithdrawMobile.js components/mobile/PayoutMobile.js /tmp/opencode/backup-mobile-task6/`

- [ ] **Step 2: Convert the three wallet components**

  Map all layout/cards/buttons/keypad/sheet styles, gradients, focus/disabled/active states, and animations to Tailwind utilities; keep amount computations, validation, copy behavior, timers, and modals unchanged; use `cn` for state variants. Target scanner 0 legacy classes in all three.

- [ ] **Step 3: Verify parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/topup,/app/withdraw,/app/payout --label wallet-group`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/withdraw --dark --label wallet-group-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/payout --widths 360,430 --label wallet-group-wide`
  `node --test tests/`
  Expected: 0 diffs/errors/overflow; non-mutating keypad digit presses, amount/preset selection, and open/close sheet probes pass (no submit); tests pass.

- [ ] **Step 4: Record result**

  Append ledger entry.

---

### Task 7: Earn group (`ReferralMobile`, `CheckinMobile`, `CapsulesMobile`, `GiftCodeMobile`)

**Files:**
- Modify: `components/mobile/ReferralMobile.js`
- Modify: `components/mobile/CheckinMobile.js`
- Modify: `components/mobile/CapsulesMobile.js`
- Modify: `components/mobile/GiftCodeMobile.js`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app/referral`, `/app/checkin`, `/app/capsules`, `/app/giftcode`

**Interfaces:**
- Consumes Tasks 1–3; `capsuleMachine.js` already converted.
- Produces converted `tm-*`, `ci-*`, `ci2-*`, `cc-*`, `gc-*` markup; keep hero/chest/phase/flame/machine animation names and gift-code modal behavior.

- [ ] **Step 1: Back up files**

  `mkdir -p /tmp/opencode/backup-mobile-task7 && cp components/mobile/ReferralMobile.js components/mobile/CheckinMobile.js components/mobile/CapsulesMobile.js components/mobile/GiftCodeMobile.js /tmp/opencode/backup-mobile-task7/`

- [ ] **Step 2: Convert the four components**

  Replace legacy classes with Tailwind utilities preserving every phase/state (`ci-hero ph-${phase}`, chest states, machine phases, referral modal, gift-code states) and pseudo-element/art layers. Do not trigger spin/claim actions in tests. Target scanner 0 legacy classes in all four.

- [ ] **Step 3: Verify parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/referral,/app/checkin,/app/capsules,/app/giftcode --label earn-group`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/capsules --dark --label earn-group-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/referral --widths 360,430 --label earn-group-wide`
  `node --test tests/`
  Expected: 0 diffs/errors/overflow; referral how-it-works modal open/close, gift-code tab/state switches, and check-in local tab probes pass (no spin/claim); animations running; tests pass.

- [ ] **Step 4: Record result**

  Append ledger entry.

---

### Task 8: HomeMobile

**Files:**
- Modify: `components/mobile/HomeMobile.js`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app`

**Interfaces:**
- Consumes Task 1–3; uses Memory/Marquee/tour/announcement/robot/fleet dynamic states.
- Produces converted `mh-*`, `mx-*`, `h2-*`, `t-*`, `k-*`, `tier-*` markup and tour modal.

- [ ] **Step 1: Back up HomeMobile**

  `mkdir -p /tmp/opencode/backup-mobile-task8 && cp components/mobile/HomeMobile.js /tmp/opencode/backup-mobile-task8/`

- [ ] **Step 2: Convert HomeMobile**

  Convert all legacy classes to Tailwind utilities; preserve tour behavior, balance hide/show, announcement, robot tap, reel/marquee animations and responsive breakpoints. Target scanner 0 legacy classes.

- [ ] **Step 3: Verify Home parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app --label home-mobile`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app --dark --label home-mobile-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app --widths 360,430 --label home-mobile-wide`
  `node --test tests/`
  Expected: 0 diffs/errors/overflow; balance hide/show, tour open/close, reel tab, and robot tap probes pass (no API mutation); tests pass.

- [ ] **Step 4: Record result**

  Append ledger entry.

---

### Task 9: BotsMobile, BotDetailMobile, PositionsMobile

**Files:**
- Modify: `components/mobile/BotsMobile.js`
- Modify: `components/mobile/BotDetailMobile.js`
- Modify: `components/mobile/PositionsMobile.js`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app/bots`, `/app/bots/sprout`, `/app/positions`

**Interfaces:**
- Consumes Tasks 1–3 and Robot/brand component styles.
- Produces converted `sr-*`, `bd-*`, `fl-*` markup including tier sections, robot detail hero/rings, fleet cards/chips/hangar states.

- [ ] **Step 1: Back up files**

  `mkdir -p /tmp/opencode/backup-mobile-task9 && cp components/mobile/BotsMobile.js components/mobile/BotDetailMobile.js components/mobile/PositionsMobile.js /tmp/opencode/backup-mobile-task9/`

- [ ] **Step 2: Convert the three components**

  Convert every legacy class and state (`fl-card done/wait/work fresh`, `fl-bay`, ring progress, tier/tone classes) to Tailwind utilities; keep animations and Robot/SVG markup classes in sync with `mobile-art.css` allowlist. Target scanner 0 legacy classes (allowlisted art classes only).

- [ ] **Step 3: Verify parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/bots,/app/bots/sprout,/app/positions --label robots-fleet`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/bots/sprout --dark --label robots-fleet-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/bots --widths 360,430 --label robots-fleet-wide`
  `node --test tests/`
  Expected: 0 diffs/errors/overflow; bots tier jump/group switch, robot-detail poke/section switch, and positions filter chip probes pass; tests pass.

- [ ] **Step 4: Record result**

  Append ledger entry.

---

### Task 10: DownloadMobile

**Files:**
- Modify: `components/mobile/DownloadMobile.js`
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: `/app/download`

**Interfaces:**
- Consumes Tasks 1–2; ripple already removed.
- Produces converted `dl-*` markup including platform tabs, steps, CTA button states, install/OS detect UI.

- [ ] **Step 1: Back up DownloadMobile**

  `mkdir -p /tmp/opencode/backup-mobile-task10 && cp components/mobile/DownloadMobile.js /tmp/opencode/backup-mobile-task10/`

- [ ] **Step 2: Convert DownloadMobile**

  Replace legacy classes with Tailwind utilities preserving all `cta` states (`idle`/`go`/`done`), platform tabs, self-check panels, gradients/pseudo-elements and animations. Target scanner 0 legacy classes.

- [ ] **Step 3: Verify Download parity**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/download --label download-mobile`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/download --dark --label download-mobile-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app/download --widths 360,430 --label download-mobile-wide`
  `node --test tests/`
  Expected: 0 diffs/errors/overflow; Android/iPhone platform tab switch probe passes; tests pass.

- [ ] **Step 4: Record result**

  Append ledger entry.

---

### Task 11: Delete `mobile.css` and final verification

**Files:**
- Modify: `app/styles/motion.css` (receive still-referenced keyframes if not already in `mobile-art.css`)
- Modify: `app/styles/mobile-art.css` (only approved irreducible art; move needed keyframes here if art-scoped)
- Delete: `app/styles/mobile.css`
- Modify: `app/layout.js` (remove `import './styles/mobile.css';`; keep any `mobile-art.css` import if used)
- Modify: `/tmp/opencode/parity/notes/PROGRESS.md`
- Test routes: all 20 mobile routes + desktop regression routes

**Interfaces:**
- Consumes all previous tasks; scanner now has no legacy classes defined anywhere.
- Produces final site without `mobile.css`.

- [ ] **Step 1: Back up CSS/imports before deletion**

  `mkdir -p /tmp/opencode/backup-mobile-final && cp app/styles/mobile.css app/styles/motion.css app/layout.js app/globals.css /tmp/opencode/backup-mobile-final/`

- [ ] **Step 2: Move required keyframes and delete `mobile.css`**

  Identify all animation names observed in Task 1 baseline/referenced by converted components; ensure each `@keyframes` exists in `motion.css` or `mobile-art.css`. Remove `app/styles/mobile.css` and its import in `app/layout.js`. Ensure no unused keyframes/shared art selectors remain in `mobile-art.css` (if file exists, only irreducible art selectors/animations).

- [ ] **Step 3: Static checks**

  Run:
  `node /tmp/opencode/tools/mobile-legacy-scan.mjs components/mobile/*.js components/AppShell.js` (expected: no legacy classes; only allowlisted art classes if any)
  `grep -rn "mobile.css" app components lib tests --include=*.js --include=*.css` (expected: no matches)
  `node --test tests/` (expected: 5 pass, 0 fail)

- [ ] **Step 4: Final parity and smoke verification**

  Run:
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app,/app/bots,/app/bots/sprout,/app/positions,/app/activity,/app/checkin,/app/capsules,/app/referral,/app/giftcode,/app/topup,/app/withdraw,/app/withdraw/history,/app/payout,/app/notifications,/app/support,/app/download,/app/account,/app/account/email,/app/account/profile,/app/account/password --label final-mobile`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app,/app/capsules,/app/account,/app/download --dark --label final-mobile-dark`
  `node /tmp/opencode/tools/mobile-parity.mjs --check --routes /app,/app/support --widths 360,430 --label final-mobile-wide`
  `node /tmp/opencode/final-smoke.mjs` (desktop/mobile auth + app/admin smoke; expected final smoke OK)
  Expected: all parity/checks 0 failures, 0 console/page errors, no overflow, keyframes present, tests 5 pass, desktop route smoke 200.

- [ ] **Step 5: Record final result**

  Append final ledger entry with final CSS sizes, deleted files, retained `mobile-art.css` contents (if any), and verification evidence. No commit (not a git repo).
