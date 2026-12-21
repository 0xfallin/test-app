# Mobile components → Tailwind v4 migration design

Date: 2026-12-19
Status: awaiting human approval

## Intent / why

The member/desktop pages and admin UI were already migrated to Tailwind v4 utility classes and their dead legacy CSS was pruned. The remaining legacy stylesheet is `app/styles/mobile.css` (541KB, ~5,750 rules, 1,559 classes, 420 keyframes), which styles the mobile shell and all mobile page components in `components/mobile/*`.

The goal is to finish the Tailwind migration on mobile so the legacy monolith can be deleted, the mobile view uses the same Tailwind v4 conventions as the rest of the app, and CSS payload shrinks.

## Goals

- Convert the mobile shell (`components/AppShell.js` `isMobile` branch) and all mobile page/shared components (`components/mobile/*.js`) to Tailwind v4 utilities and the project's `cn` helper.
- Preserve visual and behavioral parity: layout, spacing, typography, colors (warm palette), dark theme (`data-theme="dark"`), dynamic states, tap interactions, orientation/responsive behavior, and animations.
- Keep dynamic state classes expressed as conditional utility strings, not runtime `classList` mutations of legacy classes.
- Preserve animation keyframes still referenced by converted components; move only needed keyframes into existing `app/styles/motion.css` or a small dedicated keyframes stylesheet.
- Delete `app/styles/mobile.css` and its `app/layout.js` import at the end.
- Verify each batch at mobile viewports (primary 390×844; spot checks at 360×800 and 430×932) in light mode plus spot dark-mode checks.

## Non-goals

- No visual redesign, copy changes, feature additions, or backend/API changes.
- Do not touch desktop Tailwind pages, auth pages/art, admin UI, or `tokens.css`/`auth-art.css` unless a shared mobile dependency requires it.
- Does not attempt to remove Tailwind itself or replace React/Motion usage.

## Constraints

- Next.js 16 app router; follow `node_modules/next/dist/docs` before using Next-specific APIs.
- Tailwind v4 with `@theme inline`, custom `dark` variant, no preflight; arbitrary values may reference `--ap-*` tokens.
- Workspace is not a git repo: backup CSS/JS before each destructive batch and keep temporary artifacts under `/tmp/opencode/`.
- Follow `AGENTS.md` loop-prevention rules: progress ledger `/tmp/opencode/parity/notes/PROGRESS.md`; batch reads/edits; verify once per task batch; no repeated identical failing commands.
- Existing mobile CSS is minified single-line; do not line-based edit it wholesale.

## Approaches considered

1. **Staged full conversion by page/shared batch (chosen)** — convert UI/layout/components to Tailwind page by page starting with a pilot, retain a parity harness per batch, and delete `mobile.css` at the end. Cleanest end state; highest effort (8–12 batches).
2. **Hybrid: Tailwind UI + keep art-only CSS** — convert structure/buttons/cards but leave a smaller art/keyframes stylesheet. Faster and lower risk, but `mobile.css` is not fully eliminated.
3. **One-page pilot only** — convert `SupportMobile` to validate pattern and parity first, then decide. Smallest scope; doesn't finish migration now.

Chosen: staged full conversion. The pilot still happens as batch 1 to establish the parity harness and utility conventions.

## Decisions / architecture

- **Tailwind utility strings:** module-level constants/helpers per component, composed with `cn` where conditional. Reuse patterns from already-converted pages (arbitrary values referencing `--ap-*`, trailing `!` for important, `dark:` variant).
- **Pseudo-elements / complex selectors:** use Tailwind arbitrary variants (`before:`, `after:`, `[&>...]:`, `data-[...]:`, `aria-[...]:`, `group`, `peer`) and arbitrary properties where needed.
- **Dynamic states:** computed in JS and toggled via utility conditionals; no legacy `.open`, `.done`, `.lit`, `.rip`, etc. class names left behind unless they are purely semantic hooks without CSS rules.
- **Animations/keyframes:** keep all actually referenced keyframes. First move needed `@keyframes` into `app/styles/motion.css` (existing motion layering) or a small dedicated `mobile-keyframes.css`; reference them via Tailwind arbitrary `[animation:...]` utilities or module classes. Remove unused keyframes when `mobile.css` is deleted.
- **Embedded SVG art (`msvgs.js` 391KB, `shellArt.js`, `NotificationArt.js`, `capsuleMachine.js`):** convert style-driving class names in SVG/HTML markup to Tailwind utilities/arbitrary selectors wherever practical. If some complex multi-selector SVG scene art cannot be converted 1:1 without exploding markup or breaking animations, keep only that irreducible art in a small, clearly scoped stylesheet (`mobile-art.css`) and record exactly what remains. **Approved:** a small art-only CSS remainder is acceptable; `mobile.css` must still be deleted, and no legacy UI/layout rules may remain in it.
- **Parity harness:** throwaway tooling under `/tmp/opencode/tools/` (no new Playwright dependency/config in the repo). Do not reset or snapshot the dev database and do not freeze system time. Use deterministic checks on stable computed styles plus screenshots after animations settle; mask time-dependent text/values (greeting, countdowns, balances, unread counts) so comparisons stay meaningful across batches.
- **Mobile shell:** convert the `isMobile` branches in `components/AppShell.js` (nav/topbar/panel/brand/chat/dock etc.). The `.etx-orig` wrapper can be removed once no scoped mobile CSS remains, or retained temporarily while any art CSS is scoped to it. Do not change desktop (`line 645` branch) behavior.
- **Shared pieces:** `components/mobile/payoutShared.js` and any shared icon/art helpers are converted with the pages that use them.

## Batch order

1. **Pilot + parity harness:** add/extend Playwright script capturing baseline screenshots and computed-style checks for all mobile routes; convert `SupportMobile.js` first and verify pixel/computed parity.
2. **Shared + shell:** `AppShell.js` mobile branch, `NotificationArt.js`, `shellArt.js`, `msvgs.js`, `capsuleMachine.js`, `payoutShared.js` (as needed by following pages).
3. **Account group:** `AccountMobile`, `AccountProfileMobile`, `AccountPasswordMobile`.
4. **History/notifications/activity:** `WithdrawHistoryMobile`, `NotificationsMobile`, `ActivityMobile`.
5. **Wallet group:** `TopupMobile`, `WithdrawMobile`, `PayoutMobile`.
6. **Earn group:** `ReferralMobile`, `CheckinMobile`, `CapsulesMobile`, `GiftCodeMobile`.
7. **Home/robots/fleet/download:** `HomeMobile`, `BotsMobile`, `BotDetailMobile`, `PositionsMobile`, `DownloadMobile`.
8. **Cleanup:** move/verify retained keyframes, delete `mobile.css`, remove import, prune any now-unused keyframes/art rules, update ledger.

## Verification

- Existing tests: `node --test tests/` must stay 5 pass / 0 fail.
- Playwright mobile smoke (390×844 primary; 1280×900 to ensure desktop untouched) across all 19 mobile routes + shell interactions:
  - expected route loads 200, no app error text, no page/console errors, no horizontal overflow;
  - key computed styles sampled on each page (flex/grid display, spacing, colors, radius, font size) compared against baseline captured before conversion;
  - animation names running and present in CSS;
  - screenshots saved per batch for visual comparison against baseline.
- Dark-mode spot check on representative routes.
- At cleanup: no legacy mobile classes in `components/mobile/*` or mobile `AppShell.js` DOM; `mobile.css` absent; imports resolved; dev server log clean; final smoke all routes.

## Risks / mitigations

- **Huge SVG art surface** (391KB `msvgs.js` with hundreds of classes/animations): do shell/svg art in a dedicated batch; document any irreducible art fallback; verify animations.
- **Pseudo-elements and descendant selectors** in legacy CSS: use arbitrary variants and computed-style/screenshot parity checks, not guesswork.
- **Dynamic class interpolation** (e.g., `fl-card ${st}`, `s-${id}`, `tier-${tier}`): enumerate every state in JS and add parity checks; no string-built legacy classes remain.
- **Parity regressions** across 19 routes: baseline screenshots/computed-style snapshots before deleting CSS; convert in small batches; keep `mobile.css` until all consumers are migrated.
- **Backup/rollback:** copy `app/styles`, `components/mobile`, `components/AppShell.js`, and `app/layout.js` to `/tmp/opencode/backup-mobile-<timestamp>` before each destructive step; no git.
