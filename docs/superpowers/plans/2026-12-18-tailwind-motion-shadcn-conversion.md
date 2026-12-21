# Tailwind + Motion + shadcn Conversion — Milestone 1: Foundation & Auth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish the Tailwind v4 / token / shadcn-style / parity-testing foundation, fix all known Phase 0 memory leaks, and convert the auth screens (`/login`, `/signup`, `/forgot-password`) plus shared `PasswordForm` to Tailwind utilities, local shadcn-style primitives, and Motion with exact visual and behavioural parity.

**Architecture:** Tailwind v4 CSS-first with theme + utilities only (no preflight) while legacy CSS is still present; tokens extracted into `app/styles/tokens.css` and mapped through `@theme inline`; primitives live in `components/ui/` restyled to EmotradeX tokens; `motion/react` replaces state-driven transitions where parity can be verified; keyframe-heavy auth scene art stays in a dedicated, hand-owned `app/styles/auth-art.css`. Every behavioural/visual change is gated by a Playwright/CDP parity harness and flow tests in `/tmp/opencode/tools/`.

**Tech Stack:** Next.js 16.5.3 App Router, React 19.3.1, JavaScript/JSX (no TS), Tailwind CSS 4.3.5 (`tailwindcss`, `@tailwindcss/postcss`), `clsx` 2.1.1, `tailwind-merge` 3.7.3, `class-variance-authority` 0.7.1, `motion` 12.43.0, Node 26.13.0, Playwright Core + local Chromium at `/tmp/opencode/chrome-linux-arm64/chrome`.

**Spec:** `docs/superpowers/specs/2026-12-18-tailwind-motion-shadcn-conversion-design.md`

## Global Constraints

- Baseline everywhere is the app **as currently rendered**, including existing mobile additions (welcome tour, announcement bar, mobile FAB cluster, custom motion). No visual redesign, copy changes, route changes, API changes, or data-model changes.
- Project stays JavaScript/JSX; do not add TypeScript files.
- Tailwind v4 CSS-first. Import **theme + utilities only** (`tailwindcss/theme.css`, `tailwindcss/utilities.css`) **unlayered** (do not wrap them in `layer(...)`); do **not** import preflight or `@import "tailwindcss"` while legacy CSS exists. Unlayered utilities are required because legacy `/orig/css` rules are unlayered and would otherwise override layered utilities regardless of specificity. Utilities use class specificity so they beat legacy element resets (`a`, `button`, `input`, `img`) while converted components no longer carry legacy class names.
- Local shadcn-style primitives live in `components/ui/`, use `cva` + `cn`, and are restyled to EmotradeX tokens. Do not adopt default shadcn visuals or add lucide icons; icons come from `components/icons.js`.
- Use `motion/react` for state-driven animation (tab pill, pane/card state, toasts, accordions, sheets, list state). Keep Canvas robots, capsule physics, particles/confetti, and keyframe-heavy art in their renderers/`@keyframes` where Motion would drift visually.
- Preserve existing media-query thresholds from legacy CSS exactly; do not snap them to default Tailwind breakpoints (`unknown` widths use arbitrary variants such as `max-[340px]:`).
- Every new/changed effect must clean up all timers, intervals, rAF callbacks, listeners, observers, and in-flight fetches on unmount/deps change.
- Database: Neon `clocklify` from `.env.local` is the approved dev/test database (mutating flow tests allowed). Capture each route's baseline immediately before converting it because data can drift.
- Use `npm run dev` on `http://localhost:3000` for iteration; do not run `npm run build` unless a final check requires it. Dev server log is `/tmp/next-dev.log`.
- CDP/browser tests must use `http://localhost:3000` (cookie domain `localhost`), not `127.0.0.1`, so HMR URLs work.
- Viewport matrix: `360x800`, `390x866`, `1024x768`, `1280x900`, `1440x900`.
- Fonts: Geist / Geist Mono `@font-face` rules migrate into the new token stylesheet; files under `public/orig/fonts/*` stay permanently (never deleted with legacy CSS).
- Legacy CSS (`app/styles/*.css` converted parts, `public/orig/scoped.css`, `public/orig/css/*`, layout `<link>`s) is only deleted in Phase 4 after all routes are converted. Phase 1 removes legacy class names from converted JSX only.
- There is **no git repository** in `/root/clocklify.site`. Do not run `git init` or git commit steps. After each task, record changed files and verification output in `/tmp/opencode/parity/<task-name>-notes.md`.

## Review Focus

Failure modes the spec implies but no static parity check alone covers; each is pinned to a task test:

1. **Theme/language persistence + SSR**: toggling theme/language on auth screens must update `html[data-theme]`, `localStorage` (`bota-theme`, `bota-lang`), and theme-color meta where the current app does, and survive reload with no hydration/flash mismatch — covered by `auth-flows.mjs` in Tasks 1 and 9–10.
2. **Logged-in visitors on auth routes**: `/login` and `/signup` must still redirect authenticated members/staff server-side (and `/login` sends staff to `/admin` or forced password path) with no auth-screen flash — covered by `auth-flows.mjs` in Task 1 and re-run in Task 11.
3. **Keyboard-only and reduced-motion users**: form fields, password-eye, theme/language buttons, login tabs, and submit must be keyboard-operable with same focus order/visibility; `prefers-reduced-motion: reduce` disables staged auth scene/Motion transitions without hiding content — covered by `auth-flows.mjs` and parity `--motion reduce` in Tasks 9–11.
4. **Small viewport + Filipino copy**: `360x800` and `390x866` in `fil` must have no horizontal overflow, clipped controls, or wrapped buttons after utility conversion; breakpoint boundary `1024x768` must match old layout — covered by parity matrix in Task 1 and comparisons in Tasks 8–11.
5. **Auth failure / double submit / unmount during request**: invalid phone, wrong password, signup validation/mismatch, network failure, and rapid double submit must show the same errors/localized copy, reset busy state, not navigate twice, and not update state after unmounting — covered by `auth-flows.mjs` in Tasks 1 and 9–10.

---

## Scope and follow-up plans

This plan is **Milestone 1 (Phase 0 + Phase 1)** and produces a working, testable app. Later milestones get their own plans using the same harness/tokens/primitives:

- Milestone 2: member transaction routes — withdraw history, payout, capsules, top up, withdraw (+ mobile/desktop).
- Milestone 3: member content routes — notifications, activity, support, download, check-in, gift code, referral.
- Milestone 4: fleet/home/account routes — positions, bot detail, bots, home, account, profile, mobile account pages.
- Milestone 5: admin shell and tabs.
- Milestone 6: shared `AppShell` conversion, final legacy CSS/font/link cleanup, preflight decision.

---

### Task 1: Parity harness and characterization tests (no app changes)

**Files:**
- Create: `/tmp/opencode/tools/parity.mjs`
- Create: `/tmp/opencode/tools/auth-flows.mjs`
- Create: `/tmp/opencode/parity/probes-auth.json`
- Create: `/tmp/opencode/parity/notes/` (task notes)

**Interfaces:**
- `parity.mjs` CLI:
  - `capture --name <label> [--routes /login,/signup,/forgot-password,/app/account/password] [--themes light,dark] [--motion freeze|reduce] [--probes <json>]`
    writes `/tmp/opencode/parity/<label>/metrics.json` and `/tmp/opencode/parity/<label>/<route-slug>-<viewport>-<theme>.png`.
  - `compare --base <dir> --candidate <dir> [--tol 0.5] [--routes /login,...]` exits `0` only when every (filtered) base entry exists in candidate, no candidate console/page errors, no horizontal overflow, rects differ by `<= tol` px, and computed styles match within tolerance.
- `metrics.json` entry shape: `{ route, viewport, theme, motion, overflowX, fontsReady, consoleErrors: [], pageErrors: [], failedRequests: [], probes: { <key>: { rect: {x,y,w,h}, styles: { ...allowlistedProps } } } }`.
- Probe keys/selectors in `probes-auth.json` must use semantics/id/roles that conversion tasks preserve:
  - `main`, `h1`, `[role="tablist"]`, `[role="tab"]`, `form`/`[role="tabpanel"]`, `form input`, `form button[type="submit"]`, `button[title="Dark mode"], button[title="Light mode"], button[aria-label="Switch to dark mode"], button[aria-label="Switch to light mode"]`, `a[href="/forgot-password"]`, `a[href="/login"]`, and for password page `#pw-current`, `#pw-new`, `#pw-confirm`.
  - Style allowlist: `display, position, width, height, margin, padding, border, borderRadius, background, backgroundColor, backgroundImage, color, fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, boxShadow, gap, gridTemplateColumns, alignItems, justifyContent, opacity, transform, overflow, zIndex`.

- [x] **Step 1: Create the parity script with failing compare path**

  Implement `/tmp/opencode/tools/parity.mjs` using Playwright Core (`/root/.9router/runtime/node_modules/playwright-core/index.mjs`) with executable `/tmp/opencode/chrome-linux-arm64/chrome` and args `--no-sandbox --disable-gpu --disable-dev-shm-usage`. Base URL is `http://localhost:3000`.

  Capture rules:
  - Fresh browser context per route × viewport × theme; auth routes logged out.
  - Member/admin routes (`/app/account/password`, `/admin/password`) log in through `/login` with seeded credentials (`9170000002`/`Member@12345`, `9170000001`/`Admin@12345`) before navigating target; if admin lands on `/admin/password` already, capture that URL.
  - Set `localStorage.bota-theme` via `addInitScript`; wait for `networkidle` + `document.fonts.ready`; stabilize with `document.getAnimations()` paused at `800ms` for `--motion freeze`, or CDP `Emulation.setEmulatedMedia` with `prefers-reduced-motion: reduce` for `--motion reduce`; scroll to top before screenshot.
  - Ignore `ERR_ABORTED` request failures caused by navigation.

  Verify failure path first:
  `node /tmp/opencode/tools/parity.mjs compare --base /tmp/opencode/parity/does-not-exist --candidate /tmp/opencode/parity/does-not-exist`
  Expected: non-zero exit with `missing baseline` error.

- [x] **Step 2: Capture the auth baseline**

  Run:
  `node /tmp/opencode/tools/parity.mjs capture --name auth-baseline --probes /tmp/opencode/parity/probes-auth.json`
  Then self-compare:
  `node /tmp/opencode/tools/parity.mjs compare --base /tmp/opencode/parity/auth-baseline --candidate /tmp/opencode/parity/auth-baseline`
  Expected: exit `0`; metrics exist for `/login`, `/signup`, `/forgot-password` at all 5 viewports × 2 themes, plus `/app/account/password` and `/admin/password` at desktop viewports; screenshots exist; zero console/page errors recorded.

- [x] **Step 3: Write characterization flow script**

  Implement `/tmp/opencode/tools/auth-flows.mjs` (Playwright Core, mobile `390x866` + desktop `1280x900`) that asserts, without mutating data by default:
  - `/` (logged out) redirects to `/login`.
  - Login renders `h1`, login/join tabs, phone/password inputs, submit; clicking join tab sets `aria-selected`/`tabIndex` correctly and shows `/signup` CTA; password eye toggles `type`; language toggle changes heading copy and persists `bota-lang`; theme toggle sets `data-theme`, `bota-theme`, and meta `theme-color`; invalid phone shows localized error; wrong credentials show error and busy resets.
  - Signup validation: invalid phone error, password mismatch error; no network submit on invalid form.
  - Forgot page renders copy/link back to `/login`; theme toggle sets `data-theme` + `bota-theme` (no meta-theme assertion here, matching current behavior).
  - `PasswordForm` validation on desktop `/app/account/password`: weak new password error and mismatch error, no save request fired.
  - Fonts loaded: `document.fonts.check('16px Geist') === true`; body font family contains `Geist`.
  - At `360x800` with `localStorage.bota-lang='fil'`, each auth route renders Filipino copy and has no horizontal overflow (`scrollWidth <= innerWidth`), with controls/buttons within viewport.
  - Logged-in member visiting `/login` and `/signup` redirects to `/app`; admin visiting `/login` redirects to `/admin` (or `/admin/password` if forced) and `/admin/password` renders.
  - Keyboard: Tab reaches phone, password, show-password, forgot link, submit; Enter submits.
  - Network failure: `page.route('**/api/auth/login', route => route.abort())` shows error text and clears busy. Rapid double submit fires only one request; navigating to `/forgot-password` while a delayed login request is pending produces no console errors/page errors.
  - Reduced motion: context with `reducedMotion: 'reduce'` loads login without staged class hiding content and no running infinite scene animations that block interaction.
  - Optional `--with-signup`: create unique phone `9` + 9 digits derived from `Date.now()` (12 digits total with leading `9` + 9 digits after? use `9` + last 9 digits of timestamp, verify 10 digits), create account, land on `/app`; skipped by default.
  - `--theme=light|dark` style matrix is already covered by parity; flows run light plus one dark sanity toggle.

  Run `node /tmp/opencode/tools/auth-flows.mjs` before any conversion. Expected: all checks pass (this pins current behavior). If a check disagrees, fix the test to match current behavior, not the app.

- [x] **Step 4: Checkpoint notes**

  Write `/tmp/opencode/parity/notes/task-01-parity.md` with baseline path, viewport/theme coverage, flow results, console error count, and any known pre-existing quirks found.

---

### Task 2: Tailwind CSS v4 tooling without preflight and `cn` helper

**Files:**
- Modify: `package.json` (dependencies added by npm)
- Create: `postcss.config.mjs`
- Create: `jsconfig.json`
- Create: `components.json`
- Create: `lib/utils.js`
- Modify: `app/globals.css` (imports only at top; existing rules unchanged)
- Test: `tests/utils.test.mjs`, `tests/tooling.test.mjs`

**Interfaces:**
- Produces: `lib/utils.js` exports `cn(...inputs: unknown[]) => string` using `clsx` + `tailwind-merge`.
- Produces: Tailwind utility compilation available to all app/component JSX via `@/` alias and PostCSS.

- [x] **Step 1: Write failing tests**

  Create `tests/utils.test.mjs`:
  ```js
  import test from 'node:test';
  import assert from 'node:assert/strict';
  import { cn } from '../lib/utils.js';

  test('cn merges conflicting Tailwind utilities and ignores falsy values', () => {
    assert.equal(cn('px-2 py-1', false && 'hidden', undefined, null, 'px-4'), 'py-1 px-4');
    assert.equal(cn('text-sm', { 'font-bold': true, 'font-light': false }), 'text-sm font-bold');
  });
  ```

  Create `tests/tooling.test.mjs`:
  ```js
  import test from 'node:test';
  import assert from 'node:assert/strict';
  import fs from 'node:fs';

  test('Tailwind entry imports unlayered theme + utilities only (no preflight)', () => {
    const css = fs.readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
    assert.match(css, /@import\s+["']tailwindcss\/theme\.css["']\s*;/);
    assert.match(css, /@import\s+["']tailwindcss\/utilities\.css["']\s*;/);
    assert.doesNotMatch(css, /tailwindcss\/utilities\.css["']\s+layer\(/);
    assert.doesNotMatch(css, /preflight/i);
    assert.doesNotMatch(css, /@import\s+["']tailwindcss["']/);
  });
  ```

  Run `node --test tests/*.test.mjs`. Expected: FAIL (`Cannot find module '../lib/utils.js'`, missing Tailwind imports).

- [x] **Step 2: Install dependencies and create configs**

  Run:
  ```bash
  npm install clsx@^2.1.1 tailwind-merge@^3.7.3 class-variance-authority@^0.7.1
  npm install -D tailwindcss@^4.3.5 @tailwindcss/postcss@^4.3.5
  ```

  Create `postcss.config.mjs`:
  ```js
  export default { plugins: { '@tailwindcss/postcss': {} } };
  ```

  Create `jsconfig.json`:
  ```json
  { "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./*"] } } }
  ```

  Create `components.json` (shadcn config for JS project):
  ```json
  {
    "style": "new-york",
    "rsc": true,
    "tsx": false,
    "tailwind": { "config": "", "css": "app/globals.css", "baseColor": "neutral", "cssVariables": true, "prefix": "" },
    "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" },
    "iconLibrary": "lucide"
  }
  ```
  (Do not run shadcn CLI; use `components/icons.js` for app icons.)

  Create `lib/utils.js`:
  ```js
  import { clsx } from 'clsx';
  import { twMerge } from 'tailwind-merge';

  export function cn(...inputs) {
    return twMerge(clsx(inputs));
  }
  ```

  Edit the very top of `app/globals.css` to start with (no `@layer`, no `layer()` wrapper):
  ```css
  @import "tailwindcss/theme.css";
  @import "tailwindcss/utilities.css";
  ```
  Leave all existing comments/rules below unchanged.

- [x] **Step 3: Run unit tests**

  Run `node --test tests/*.test.mjs`. Expected: PASS.

- [x] **Step 4: Restart dev server and verify zero visual change**

  Stop the existing `npm run dev` process, restart from `/root/clocklify.site` with `npm run dev > /tmp/next-dev.log 2>&1 &`, wait for ready, verify `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/login` returns `200` and `/tmp/next-dev.log` has no PostCSS/Tailwind errors.

  Run:
  ```bash
  node /tmp/opencode/tools/parity.mjs capture --name auth-tooling --probes /tmp/opencode/parity/probes-auth.json
  node /tmp/opencode/tools/parity.mjs compare --base /tmp/opencode/parity/auth-baseline --candidate /tmp/opencode/parity/auth-tooling
  node /tmp/opencode/tools/auth-flows.mjs
  ```
  Expected: compare exit `0`, flows all pass.

- [x] **Step 5: Notes**

  Record changes and test output in `/tmp/opencode/parity/notes/task-02-tooling.md`.

---

### Task 3: Token layer, migrated fonts, and `@theme inline`

**Files:**
- Create: `app/styles/tokens.css`
- Modify: `app/globals.css` (add `@import "./styles/tokens.css";` with imports at top, plus `@theme inline` and `@custom-variant dark` blocks after imports)
- Modify: `app/styles/base.css` (remove moved `:root` / `:root[data-theme=dark]` blocks only; keep all other rules)
- Test: `tests/tokens.test.mjs`

**Interfaces:**
- Produces: `tokens.css` owns shared tokens (`--ap-*`, base light/dark palette, font vars/`@font-face`); `app/globals.css` maps them into Tailwind via `@theme inline`: `bg-surface`, `bg-surface-2`, `bg-bg`, `text-ink`, `text-fg`, `text-muted`, `text-dim`, `border-line`, `bg-violet`, `bg-cyan`, `bg-gold`, `bg-green`, `bg-red`, `bg-sky`, `bg-pink`, `bg-violet-soft`, `rounded-card`, `rounded-control`, `shadow-card`, `shadow-sm`, `shadow-lg`, `font-sans`, `font-mono`, `ease-pw`, `ease-spring`; `dark:` variant maps to `[data-theme=dark]` ancestor via `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`.

- [x] **Step 1: Write failing token tests**

  Create `tests/tokens.test.mjs`:
  ```js
  import test from 'node:test';
  import assert from 'node:assert/strict';
  import fs from 'node:fs';

  const tokens = fs.readFileSync(new URL('../app/styles/tokens.css', import.meta.url), 'utf8');
  const globals = fs.readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');

  test('tokens define migrated Geist font faces and keep /orig/fonts URLs', () => {
    assert.match(tokens, /font-family:\s*Geist\b/);
    assert.match(tokens, /font-family:\s*Geist Mono\b/);
    assert.match(tokens, /url\(\/orig\/fonts\/22a5144ee8d83bca-s\.p\.woff2\)/);
    assert.match(tokens, /url\(\/orig\/fonts\/7d4881bb7e1bf84d-s\.p\.woff2\)/);
  });

  test('tokens map EmotradeX variables into inline Tailwind theme', () => {
    assert.match(globals, /@import\s+["']\.\/styles\/tokens\.css["']/);
    assert.match(globals, /@theme\s+inline\s*\{/);
    assert.match(globals, /@custom-variant\s+dark\s+\(&:where\(\[data-theme=dark\],\s*\[data-theme=dark\]\s*\*\)\);/);
    for (const key of ['--color-ink', '--color-surface', '--color-muted', '--color-violet', '--radius-card', '--shadow-card', '--ease-spring']) {
      assert.ok(globals.includes(key), `missing ${key}`);
    }
  });

  test('tokens do not import preflight', () => {
    assert.doesNotMatch(tokens, /preflight/i);
  });
  ```

  Run `node --test tests/tokens.test.mjs`. Expected: FAIL (`tokens.css` missing).

- [x] **Step 2: Create `app/styles/tokens.css`**

  - Copy all Geist/Geist Mono/fallback `@font-face` rules verbatim from `public/orig/scoped.css` (keep `/orig/fonts/*` URLs; do not retype unicode ranges). `public/orig/scoped.css` and `/orig/fonts/*` stay untouched.
  - Move the `:root` and `:root[data-theme=dark]` `--ap-*` token blocks from `app/styles/base.css` into `tokens.css` exactly (delete them from `base.css`).
  - Copy the shared light/dark base palette variables (`--bg`, `--surface`, `--surface-2`, `--line`, `--line-2`, `--fill-1`, `--fill-2`, `--fg`, `--fg2`, `--muted`, `--dim`, `--accent`, `--accent-strong`, `--up`, `--down`, `--warn`, `--font-display`, `--font-mono`, `--on-lime`, etc.) from the `:root` / `:root[data-theme=dark]` blocks in `public/orig/css/08cca4b84d80fae5.css` and `public/orig/css/7bb783b98971de45.css` into `:root` / `:root[data-theme=dark]` in `tokens.css` verbatim. Do not move `.pw`/`.inb`/`.wh`/`.cc` scoped token blocks yet; their plans move them when those pages convert, and they remain available from legacy CSS until Phase 4.
  - Add `@import "./styles/tokens.css";` immediately after the Tailwind imports in `app/globals.css` (before all other rules).
  - Add the `@theme inline` block to `app/globals.css` after the imports (not in `tokens.css`), with no self-referential `--font-mono` alias:
    ```css
    @custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));

    @theme inline {
      --font-sans: "Geist", "Geist Fallback", system-ui, -apple-system, "Segoe UI", sans-serif;
      --font-mono: "Geist Mono", "Geist Mono Fallback", ui-monospace, SFMono-Regular, Menlo, monospace;
      --color-bg: var(--bg);
      --color-surface: var(--surface);
      --color-surface-2: var(--surface-2);
      --color-ink: var(--ap-ink);
      --color-fg: var(--fg);
      --color-muted: var(--ap-muted);
      --color-dim: var(--dim);
      --color-line: var(--ap-border);
      --color-violet: var(--ap-violet);
      --color-violet-soft: var(--ap-violet-soft);
      --color-cyan: var(--ap-cyan);
      --color-gold: var(--ap-gold);
      --color-green: var(--ap-green);
      --color-red: var(--ap-red);
      --color-sky: var(--ap-sky);
      --color-pink: var(--ap-pink);
      --radius-card: var(--ap-r);
      --radius-control: var(--ap-r-sm);
      --shadow-sm: var(--ap-shadow-sm);
      --shadow-card: var(--ap-shadow);
      --shadow-lg: var(--ap-shadow-lg);
      --ease-pw: cubic-bezier(.2, .8, .2, 1);
      --ease-spring: cubic-bezier(.34, 1.56, .64, 1);
    }
    ```
    Keep existing globals rules below these blocks unchanged.

- [x] **Step 3: Run unit tests and parity**

  Run `node --test tests/*.test.mjs`; expected PASS.

  Run:
  ```bash
  node /tmp/opencode/tools/parity.mjs capture --name auth-tokens --probes /tmp/opencode/parity/probes-auth.json
  node /tmp/opencode/tools/parity.mjs compare --base /tmp/opencode/parity/auth-baseline --candidate /tmp/opencode/parity/auth-tokens
  node /tmp/opencode/tools/auth-flows.mjs
  ```
  Expected: compare exit `0`; flows pass (including Geist font check).

- [x] **Step 4: Notes**

  Record changed files, test output, and token list in `/tmp/opencode/parity/notes/task-03-tokens.md`.

---

### Task 4: Shared leak fixes — `useApi`, `CopyButton`, `AppShell` toasts/ripple

**Files:**
- Modify: `components/ui.js` (`useApi`, `CopyButton`)
- Modify: `components/AppShell.js` (toast timers, ripple removal timer, notifications fetch alive guard)
- Create: `/tmp/opencode/tools/leak-check.mjs` (scenario runner)
- Test: `/tmp/opencode/tools/leak-check.mjs --scenario shared`

**Interfaces:**
- `useApi(url, deps)` keeps return `{ data, loading, error, reload, setData }`; `reload(opts)` still accepts `{ silent, keepError, signal }`.
- `leak-check.mjs` CLI: `node /tmp/opencode/tools/leak-check.mjs --scenario shared|capsules|history|payout|positions|all [--base http://localhost:3000]`; exits non-zero when leak assertions fail. It instruments browser globals via `addInitScript` (active timeouts/intervals/rAF/listeners/observers/fetches with signals) and exposes counts; SPA navigation uses link clicks / history traversal so instrumentation survives.

- [x] **Step 1: Implement leak instrumentation and failing `shared` scenario**

  `shared` scenario (mobile + desktop contexts, member login `9170000002`/`Member@12345`, `bota-tour-done=1`):
  - Use SPA navigation to `/app/positions` and immediately navigate back to `/app`; assert every fetch recorded for `/api/positions` has `signal.aborted === true` after leaving (before fix: no signal/not aborted → FAIL).
  - Fire `etx-toast` 3 times, immediately leave shell route? (or mount/unmount combined with page navigation), wait > 3.8s; assert tracked 3800ms timers were cleared on unmount or completed without growth across 3 cycles.
  - Cycle a page containing `CopyButton` (`/app/referral` desktop) — click copy, immediately navigate away, assert pending 1800ms copy timer count for that interaction is 0 within 200ms after leaving.
  - Record baseline after app is loaded; after each cycle allow short timers <= 250ms to settle (wait 400ms) then assert intervals/rAF/listeners/observers and long timers return to baseline (tolerance 0).

  Run `node /tmp/opencode/tools/leak-check.mjs --scenario shared`. Expected before fixes: FAIL on un-aborted fetch and/or pending timers.

- [x] **Step 2: Fix `useApi` cleanup**

  In `components/ui.js`, add an `abortRef` holding the current `AbortController`. On each `reload`: abort any prior controller, create a new controller, forward `opts.signal` abort into it (and remove listener when done), pass its signal to `api(url, { signal })`. In the effect cleanup: increment `reqId`, abort controller, clear ref. Ignore `AbortError` without state updates.

- [x] **Step 3: Fix `CopyButton` and `AppShell` timers**

  - `CopyButton`: store timeout id in a ref, clear previous before setting, clear on unmount; wrap `execCommand` fallback textarea in `try/finally { ta.remove(); }` (or use shared `copyText` helper if extracted later).
  - `AppShell`: keep a `timers` ref `Set` for toast 3800ms timers and ripple 680ms removal timers; register/remove ids, clear all on unmount. In `onNotif` event fetch, guard state update with mounted/alive ref (or abort controller) so unmounting ignores late responses.

- [x] **Step 4: Rerun leak check**

  Run `node /tmp/opencode/tools/leak-check.mjs --scenario shared`. Expected: PASS. Rerun `node /tmp/opencode/tools/auth-flows.mjs` and `node /tmp/opencode/tools/check-mobile-interactions.mjs` (copy/toast regressions on converted/non-converted pages) — both must pass.

- [x] **Step 5: Notes**

  Record before/after leak counts in `/tmp/opencode/parity/notes/task-04-shared-leaks.md`.

---

### Task 5: Leak fixes — capsule machine and capsules page

**Files:**
- Modify: `components/mobile/capsuleMachine.js`
- Modify: `components/mobile/CapsulesMobile.js`
- Test: `/tmp/opencode/tools/leak-check.mjs --scenario capsules`

**Interfaces:**
- `useCapsuleMachine(trigger)` keeps `{ hostRef, start, stop, slowmo, mark, pick, dropOut }`.
- `CapsulesMobile` keeps rendered copy/classes/markup visual output; add `RevealAmount` local component to isolate per-frame updates.

- [x] **Step 1: Extend leak-check `capsules` scenario and confirm failure**

  Scenario: fresh account with a capsule spin available (signup unique 10-digit phone via UI when needed, or use a seeded member known to have an unspun capsule; mark test account in notes) at mobile `390x866`; SPA-navigate `/app` → `/app/capsules`; click spin; wait until an instrumented `setTimeout` with delay `1100` is registered (from `dropOut`); immediately history-back to `/app` (SPA); assert that 1100ms timeout is cleared/no active timer created by the capsule page remains, and no rAF created by page runs/restarts after leaving. Also cycle `/app/capsules` → `/app` 3× without spin and assert active intervals/rAF/listeners/observers return to baseline.

  Run `node /tmp/opencode/tools/leak-check.mjs --scenario capsules`. Expected before fixes: FAIL (1100ms timer remains after unmount / page rAF can restart).

- [x] **Step 2: Fix `capsuleMachine.js`**

  - Remove unused `drawRef`.
  - Add `mountedRef`/disposed ref set true in effect mount, false in cleanup; in cleanup cancel rAF, clear tracked drop timeout, null `nodesRef`/`physicsRef`.
  - In `startLoop`/frame callbacks and timeout callbacks, bail without scheduling rAF/state when unmounted.
  - Track the `1100ms` timeout in a ref; clear it on unmount and when a new drop starts; guard its callback with mounted check and reset only if still mounted.

- [x] **Step 3: Fix `CapsulesMobile.js`**

  - Make `wait` (module-level promise) unnecessary/unused if no longer referenced; ensure `waitSkippable` cancels its tracked timeout on unmount/skip and resolves/cancels pending promise so no dangling resolver (store cancel on ref, clear on finish, and resolve via cleanup when unmounted if needed).
  - Guard async flow after awaits with `mounted.current` before `setState`/timers; `clearTimers` also clears timers on unmount as already done.
  - Extract the animated amount into `RevealAmount({ amount, duration, reduced })` using its own rAF state so `CapsulesMobile` does not rerender the whole page every frame; cancel rAF on unmount; remove unused `sector` parameter and any dead refs/imports.

- [x] **Step 4: Rerun leak-check and parity smoke**

  Run `node /tmp/opencode/tools/leak-check.mjs --scenario capsules`. Expected: PASS.
  Run existing capsule interaction checks (`node /tmp/opencode/tools/check-mobile-interactions.mjs` or relevant capsule section) plus a parity smoke of `/app/capsules` mobile (`390x866`, light/dark) capturing metric equality for `.dash`/main and no overflow/console errors. Record results.

- [x] **Step 5: Notes**

  Write `/tmp/opencode/parity/notes/task-05-capsule-leaks.md`.

---

### Task 6: Leak fixes — withdraw history, payout sheet/shared helpers

**Files:**
- Modify: `components/mobile/WithdrawHistoryMobile.js`
- Modify: `components/mobile/PayoutMobile.js`
- Modify: `components/mobile/payoutShared.js`
- Test: `/tmp/opencode/tools/leak-check.mjs --scenario history,payout`

- [x] **Step 1: Extend leak-check scenarios and confirm failures**

  `history`: SPA-navigate `/app` → `/app/withdraw/history`; trigger hash-scroll path (`#wd-<id>` via history/hash navigation) and immediately leave before 150ms timer fires; assert 150ms scroll timer cleared and `document.fonts.ready` resolution does not call state setters after unmount (instrument via `setInd`? detect active timer count + no pending timer after leave). Cycle route 3× and assert no rAF/timer/listener growth.

  `payout`: SPA-navigate `/app/payout`, open a wallet edit sheet, open bank picker, press Escape, press Escape, quickly leave route; assert `pw-lock` classes removed from `documentElement`/`.etx-orig`, keydown listener count returns to baseline, no remaining 220/320/1600ms timers, and repeat open/close does not grow listeners (checks effect dependency churn). Also exercise copy action and leave; assert 1600ms timer cleared (CopyRow already cleans; verify).

  Run `node /tmp/opencode/tools/leak-check.mjs --scenario history,payout`. Expected before fixes: FAIL.

- [x] **Step 2: Fix `WithdrawHistoryMobile.js`**

  - Store scroll `setTimeout` id in a ref and clear on unmount/re-trigger.
  - Guard `document.fonts?.ready.then(measure)` with a mounted/cancelled flag and skip `setInd` after unmount; also check `window` resize listener cleanup remains.
  - Memoize `Timeline`/withdrawal row/card subcomponents with `React.memo`, cache `Intl.DateTimeFormat('en-PH', {...})` instances module-level instead of calling `toLocaleString` per render (verify formatted strings identical), and keep callbacks stable where passed to memoized children.

- [x] **Step 3: Fix `PayoutMobile.js` and `payoutShared.js`**

  - `PayoutSheet`: register the Escape keydown listener and `pw-lock` class toggle in one effect when the sheet mounts; read latest `bank`/`bankPicker`/`close` through refs so the effect does not depend on `[bank, close]`; cleanup unchanged on close/unmount. Clear line-224 timer before scheduling new one; keep focus/keyboard behavior identical.
  - `payoutShared.js`: wrap fallback textarea copy in `try/finally` removing textarea; make `SavedToast` keep `onDone` in a ref and use effect dependencies `[text]` so inline callbacks don't reset the 2600ms timer every render; still clear timer on unmount.

- [x] **Step 4: Rerun leak-check and payout/history flow checks**

  Run `node /tmp/opencode/tools/leak-check.mjs --scenario history,payout`. Expected: PASS.
  Run relevant existing mobile interaction tests for payout and withdraw history (copy, tabs, accordion, sheet close/Escape) and verify no console errors. Record output.

- [x] **Step 5: Notes**

  Write `/tmp/opencode/parity/notes/task-06-history-payout-leaks.md`.

---

### Task 7: Leak fixes — positions and withdraw mobile rAF/timers

**Files:**
- Modify: `components/mobile/PositionsMobile.js`
- Modify: `components/mobile/WithdrawMobile.js`
- Test: `/tmp/opencode/tools/leak-check.mjs --scenario positions,withdraw`

- [x] **Step 1: Extend leak-check scenarios and confirm failures**

  `positions`: SPA-navigate `/app` → `/app/positions?new=<active position id>` (fetch id from `/api/positions` or DOM) then immediately history-back before 6000ms timer ends; assert 6000ms timer cleared and rAF scheduled for `scrollIntoView` is canceled on unmount (also instrument `scrollIntoView`/`focus` calls after leave and assert none happen post-leave). Repeat SPA cycle 3× and assert rAF/listener/timer counts return to baseline.

  `withdraw`: SPA-navigate `/app/withdraw`, trigger an action that schedules rAF/focus (e.g. open keypad/amount) and shake validation (`triggerShake` via invalid amount submit), immediately history-back; assert no pending shake/rAF timers remain and no post-leave scroll/focus calls; repeat 3× assert counts return to baseline.

  Run `node /tmp/opencode/tools/leak-check.mjs --scenario positions,withdraw`. Expected before fixes: FAIL.

- [x] **Step 2: Fix `PositionsMobile.js`**

  Store the `requestAnimationFrame` id in a ref, cancel on effect cleanup and before scheduling a new one; guard state/test timer updates with mounted check. Keep `?new=<id>` URL cleanup behavior identical.

- [x] **Step 3: Fix `WithdrawMobile.js`**

  Track both rAF ids (scroll-to-amount and triggerShake scheduling) in refs, cancel on unmount and before re-scheduling; clear shake timer on unmount; guard `setShaking`/focus calls with mounted check. Keep `WithdrawDone` auto timer cleanup and keypad timer cleanup intact.

- [x] **Step 4: Rerun leak-check and existing mobile flow checks**

  Run `node /tmp/opencode/tools/leak-check.mjs --scenario positions,withdraw`. Expected: PASS.
  Run existing withdraw/positions interaction checks and verify no console errors. Record output.

- [x] **Step 5: Notes**

  Write `/tmp/opencode/parity/notes/task-07-positions-withdraw-leaks.md`.

---

### Task 8: Convert `/forgot-password` and establish first UI primitives

**Files:**
- Create: `components/ui/icon-button.js`
- Create: `components/ui/card.js`
- Create: `components/ui/alert.js` (only if needed for shared patterns; otherwise defer until Task 10)
- Modify: `app/forgot-password/ForgotClient.js`
- Modify: `components/Brand.js` (only if needed to support Forgot's Link wrapper without changing output)
- Test: parity compare for `/forgot-password`, `auth-flows.mjs`

**Interfaces:**
- `components/ui/icon-button.js` exports `IconButton` (props: `aria-label`, `title?`, `pressed?`, `className?`, `children`, `...buttonProps`) forwarding props to `<button type="button" data-slot="icon-button">`; `cva` variants cover `tool` (matches `.theme-tg`), `bare`, `soft`; `cn` merges classes.
- `components/ui/card.js` exports `Card` (`as` default `div`, `variant: 'default' | 'glass' | 'auth'`, `className`, children, rest) with `data-slot="card"`.
- `components/ui/alert.js` exports `Alert` (`variant: 'ok' | 'warn' | 'bad' | 'info'`, children, `data-slot="alert"`) reproducing `.ap-banner` visual used by PasswordForm later.

- [x] **Step 1: Capture fresh forgot baseline immediately before editing**

  Run:
  `node /tmp/opencode/tools/parity.mjs capture --name auth-pre-forgot --routes /forgot-password --probes /tmp/opencode/parity/probes-auth.json`
  (Use it for exact numeric/style reference; full `auth-baseline` was captured in Task 1.)

- [x] **Step 2: Build primitives and convert `ForgotClient.js`**

  - `IconButton` `tool` variant reproduces `.theme-tg` dimensions, radius, border/background/color/hover/focus styles using Tailwind utilities + tokens; icon color uses explicit `text-[...]`/token colors matching computed baseline in light/dark.
  - Use existing `components/Brand.js` inside `<Link href="/" className=...>` (preserve exact brand markup/imgs) instead of duplicating brand markup; keep icon SVGs/markup exact (moon SVG unchanged; theme toggle behavior unchanged: sets `theme`, `document.documentElement.dataset.theme`, `localStorage.bota-theme`, does not touch meta).
  - Replace `.as-*` classes in `ForgotClient.js` with Tailwind utilities reproducing `.as`, `.as-lang`, `.as-wrap`, `.as-brand`, `.as-botwrap`, `h1`, `.as-sub`, `.as-card`, `.as-foot` from `public/orig/css/eb9bb7294546d8f2.css` + `08cca4b84d80fae5.css` at all breakpoints using the `dark:` custom variant from Task 3 for `[data-theme=dark]` styles. Preserve exact values from original selectors including media queries via arbitrary `max-[...]:`/`min-[...]:`.
  - Keep `/robots/nova.svg` image markup, heading text, paragraph text, link href `/login`, `main` element unchanged. Do not delete legacy CSS rules yet.

- [x] **Step 3: Verify parity and flows**

  Run:
  ```bash
  node /tmp/opencode/tools/parity.mjs capture --name auth-forgot --routes /forgot-password --probes /tmp/opencode/parity/probes-auth.json
  node /tmp/opencode/tools/parity.mjs compare --base /tmp/opencode/parity/auth-pre-forgot --candidate /tmp/opencode/parity/auth-forgot
  node /tmp/opencode/tools/auth-flows.mjs
  ```
  Expected: compare exit `0` (geometry within 0.5px, probe styles match), flows pass; manually inspect before/after screenshots at `360x800`, `390x866`, `1280x900` light/dark for identical look.
  Also grep `ForgotClient.js` has no `as-` legacy class names.

- [x] **Step 4: Notes**

  Write `/tmp/opencode/parity/notes/task-08-forgot.md` with probe diffs/notes.

---

### Task 9: Convert `/login` — primitives, auth art stylesheet, Tailwind + Motion

**Files:**
- Create: `components/ui/button.js`
- Create: `components/ui/input.js`
- Create: `components/ui/field.js`
- Create: `components/Flag.js`
- Create: `app/styles/auth-art.css`
- Modify: `app/globals.css` (import `./styles/auth-art.css`; ensure no preflight)
- Modify: `app/login/LoginClient.js`
- Modify: `components/Brand.js` (only if needed to preserve markup parity)
- Test: parity compare `/login`, `auth-flows.mjs`

**Interfaces:**
- `components/ui/button.js` exports `Button` (`data-slot="button"`; `type="button"` unless `type` passed) and `buttonVariants` from `cva`: base layout/reset matching existing buttons; variants `primary`, `soft`, `ghost`, `gold`, `danger`, `auth` (login gradient button with shine/active press behavior preserved); sizes `sm`, `md`, `xl`, `block`/full-width support; props forward `aria-*`, `disabled`, `aria-disabled`, children.
- `components/ui/input.js` exports `Input` (`data-slot="input"`) variants `app` (matches `.ap-input`) and `auth` (transparent borderless input inside auth field, width full, `hasRight`/padding for eye button via class), forwards ref and props.
- `components/ui/field.js` exports `Field` (`data-slot="field"`) variants `app` (label stacked above input, optional hint/error) and `auth` (boxed `.lg-f` styling, `<small>` label uppercase, supports `htmlFor`, `label`, `prefix`/`right` slots, `state` (`ok`/`bad`) via `data-state`, error/hint). Must render label/input association intact.
- `components/Flag.js` exports default `Flag({ code })` with exact SVG markup currently in `LoginClient.js`/`SignupClient.js` for `'ph'`/`'us'`.

- [x] **Step 1: Capture fresh login baseline and run flow baseline**

  Run:
  ```bash
  node /tmp/opencode/tools/parity.mjs capture --name auth-pre-login --routes /login --probes /tmp/opencode/parity/probes-auth.json
  node /tmp/opencode/tools/auth-flows.mjs
  ```
  Expected: capture succeeds; flows pass before edits.

- [x] **Step 2: Build auth primitives and shared `Flag`**

  Implement `button.js`, `input.js`, `field.js`, `Flag.js` per interfaces using `cva`/`cn` and tokens. Derive exact visual values from `.lg-f`, `.lg-f input`, `.lg-f small`, `.lg-f .lg-ph-row`, `.lg-cc`, `.lg-eye`, `.lg-btn`, `.lg-btn:disabled`, `.lg-btn:active`, `.lg-btn:after` shine animation (keep keyframe in `auth-art.css` if used) and dark-theme selectors in `public/orig/css/29bbffb273e4c072.css`; preserve all focus/hover/disabled states and media queries. Use `components/icons.js` or exact inline SVGs currently used by login (do not swap icon shapes).

- [x] **Step 3: Create `app/styles/auth-art.css` for login scene/art only**

  Move/translate from `public/orig/css/29bbffb273e4c072.css` only the keyframe-heavy scene art for login: background mesh/dots, stage beams/floor/scene, mate positioning/enter/hop/run animations, shadow/dust, pedestal rings/scan, hero wake/burst, clap, coin/tick/pay/say elements, join-bonus gift box scene (`lgb-*` shared with signup), and `@keyframes` they use. Keep static layout/colour/typography/form styling out of this file — those go to Tailwind utilities/primitives. Rename art class prefix to `auth-*` (or scope under `auth-art` root) consistently in markup and CSS; remove corresponding legacy class names from `LoginClient.js`. Preserve exact animation durations/delays/easings/iterations and reduced-motion behavior (`@media (prefers-reduced-motion: reduce)`), and preserve `staged` tap-to-skip behavior (`cs` class toggle removed on tap/reduced-motion) with same visual result. Import `./styles/auth-art.css` from `app/globals.css`. Do not edit/delete `public/orig/css/*` yet.

- [x] **Step 4: Convert `LoginClient.js` markup and state-driven motion**

  - Replace wrapper `.lg`, `.lg-top`, `.lg-body`, `.lg-form`, `.lg-card`, `.lg-tabs`, `.lg-panes`, `.lg-pane`, `.lg-row`, `.lg-err`, `.lg-perks`, `.lg-trust`, `.lg-or`/`.lg-signup` etc. with Tailwind utilities matching baseline at all breakpoints and dark theme; use `Button`/`Input`/`Field`/`IconButton` (theme/lang buttons) and existing `Robot` for art; reuse `Flag` and `Brand` (Link not wrapper for top brand as currently plain span—preserve element structure).
  - Tab pill and pane state: use `motion/react` (`motion.span`/`AnimatePresence`) to animate the pill position and pane visibility/state transitions exactly matching original `.lg-pill` (`0.32s cubic-bezier(.2,.8,.2,1)` transform) and pane/card CSS transitions (inspect `.lg-tcard[data-tab]`, `.lg-panes`, `.lg-pane` rules). Preserve `role="tab"`, `aria-selected`, `tabIndex`, `id`s `lg-t-login`, `lg-t-join`, `lg-p-login`, `lg-p-join`, `inert` behavior, and `router.prefetch('/signup')` on join selection. Honor `useReducedMotion`/`reducedMotion` so motion duration is zero/instant as current CSS does.
  - Keep all copy/TEXT EN/FIL strings, phone normalization, validation, error text, login API flow/redirects unchanged. Add abort controller/ref cleanup so an in-flight login fetch cannot set state after unmount (abort on unmount); busy resets on failure exactly as now.
  - Keep scene staging click-to-skip handler and touch/`title="Tap to skip"` unchanged.

- [x] **Step 5: Verify parity, visuals, and flows**

  Run:
  ```bash
  node /tmp/opencode/tools/parity.mjs capture --name auth-login --routes /login --probes /tmp/opencode/parity/probes-auth.json
  node /tmp/opencode/tools/parity.mjs compare --base /tmp/opencode/parity/auth-pre-login --candidate /tmp/opencode/parity/auth-login
  node /tmp/opencode/tools/auth-flows.mjs
  ```
  Expected: compare exit `0`; flows pass including tabs, language, theme, errors, keyboard, reduced motion, double-submit, network failure. Manually inspect before/after screenshots at 360/390/1024/1280/1440 light+dark and verify no legacy `.lg-*`/`.sg-*` class names remain in `LoginClient.js` (except documented `auth-*` art classes).

- [x] **Step 6: Notes**

  Write `/tmp/opencode/parity/notes/task-09-login.md` with parity diff summary, Motion timings chosen, and screenshot notes.

---

### Task 10: Convert `/signup` and shared `PasswordForm`

**Files:**
- Modify: `app/signup/SignupClient.js`
- Modify: `app/styles/auth-art.css` (add signup scene/stage art keyframes/rules translated from legacy CSS)
- Modify: `components/PasswordForm.js`
- Modify: `components/ui/alert.js` / `components/ui/card.js` if variants needed for PasswordForm
- Test: parity compare `/signup`, `/app/account/password`, `/admin/password`; `auth-flows.mjs`; grep checks

**Interfaces:**
- `PasswordForm` props unchanged (`{ forced, role, homeHref }`), all field ids `pw-current`, `pw-new`, `pw-confirm`, submit behavior/validation/copy unchanged.
- `SignupClient` props unchanged (`{ initialRef }`), all input ids `username`, `password`, `confirm`, `referralCode`, API flows unchanged.

- [ ] **Step 1: Capture fresh baseline for signup + password pages**

  Run:
  ```bash
  node /tmp/opencode/tools/parity.mjs capture --name auth-pre-signup-password --routes /signup,/app/account/password,/admin/password --probes /tmp/opencode/parity/probes-auth.json
  ```
  Confirm screenshots/metrics exist (desktop for account/admin password; signup all 5 viewports). Run `auth-flows.mjs` baseline pass.

- [ ] **Step 2: Convert `SignupClient.js` to Tailwind + primitives + auth art**

  - Reuse `Brand`, `Flag`, `Button`, `Input`, `Field`, `IconButton`; replace `.lg`, `.sg-*`, `.lgb-*`, `.lg-form`, `.lg-card`, `.lg-signup`, `.lg-or`, etc. with Tailwind utilities matching baseline at all breakpoints/themes. Keep exact copy, validation messages, `normalizePhoneInput`, `localStorage` keys (`alon_ref`, `bota-lang`, `bota-theme`, `bota-joined`), `router.replace` flows, and input ids/attributes.
  - Add signup scene/mascot keyframes (`.sg-stage`, `.sg-r`, `.sg-fly*`, `.sg-swoop`, `.sg-react`, `.sg-lean`, `.sg-fly-in`, `.sg-trail`, `.sg-jet`, `.sg-say`, and any remaining `lgb-*` bonus animation rules) to `app/styles/auth-art.css` with `auth-*` naming; use existing `Robot` components unchanged (art seam).
  - Bonus counter interval already cleaned; preserve Visual bonus number and `pre/go` state. Remove dead `shake` state and its untracked `setTimeout`s (markup only renders `{shake ? null : null}`; confirm no CSS depends on it); error paragraphs still render exactly as before.
  - Add abort controller for signup/login follow-up fetch on unmount; prevent double-submit; ensure busy reset/error handling matches current behavior including redirect on login-step failure.
  - Verify `SignupClient.js` has no legacy `.lg-*`/`.sg-*`/`.lgb-*`/`.as-*` class names (only new `auth-*` art classes if any).

- [ ] **Step 3: Convert `PasswordForm.js` to Tailwind + primitives**

  - Replace `.ap-pw-card`, `.ap-pw-wrap`, `.ap-pw-eye`, `.ap-field`, `.ap-input`, `.ap-hint`, `.ap-pw-meter`, `.ap-pw-bars`, `.ap-pw-label`, `.ap-pw-rules`, `.ap-banner`, `.ap-mini-note`, `.ap-btn` with `Card`, `Alert`, `Field`, `Input`/`IconButton` or Tailwind utilities using tokens for light/dark exact styles from `app/styles/account.css`/`base.css`/`motion.css`.
  - Keep all ids (`pw-current`, `pw-new`, `pw-confirm`), validation text, strength rules, `forced`/`done` banners, button labels/disabled behavior, `router.replace/refresh` logic and toast calls unchanged. Ensure any `show` toggles accessible behavior matches existing.
  - Do not change `app/app/account/password/page.js` or `app/admin/password/page.js`; only shared `PasswordForm` styling/markup changes.

- [ ] **Step 4: Verify parity and flows**

  Run:
  ```bash
  node /tmp/opencode/tools/parity.mjs capture --name auth-signup-password --routes /signup,/app/account/password,/admin/password --probes /tmp/opencode/parity/probes-auth.json
  node /tmp/opencode/tools/parity.mjs compare --base /tmp/opencode/parity/auth-pre-signup-password --candidate /tmp/opencode/parity/auth-signup-password
  node /tmp/opencode/tools/parity.mjs capture --name auth-signup-reduce --routes /signup --themes light,dark --motion reduce --probes /tmp/opencode/parity/probes-auth.json
  node /tmp/opencode/tools/auth-flows.mjs
  node /tmp/opencode/tools/auth-flows.mjs --with-signup
  ```
  Expected: parity compare exits `0`; reduced-motion capture has zero overflow/console/page errors; flows pass including signup validation, real signup redirect to `/app`, password form validation; no console errors. Manually inspect before/after screenshots for signup and password pages light/dark at relevant viewports and the reduced-motion screenshots for visible content. Grep `app/signup/SignupClient.js components/PasswordForm.js` has no legacy auth/password classes.

- [ ] **Step 5: Notes**

  Write `/tmp/opencode/parity/notes/task-10-signup-password.md`.

---

### Task 11: Milestone 1 verification and handoff report

**Files:**
- Create: `/tmp/opencode/parity/notes/milestone-1-report.md`
- No app edits unless a failing check requires a fix (fix with a failing repro first, then rerun).

- [ ] **Step 1: Full auth parity matrix (light/dark, all 5 viewports, freeze + reduced motion)**

  Run:
  ```bash
  node /tmp/opencode/tools/parity.mjs capture --name milestone1-final --routes /login,/signup,/forgot-password,/app/account/password,/admin/password --probes /tmp/opencode/parity/probes-auth.json
  node /tmp/opencode/tools/parity.mjs compare --base /tmp/opencode/parity/auth-baseline --candidate /tmp/opencode/parity/milestone1-final
  ```
  Expected: exit `0`, zero new console/page errors, no horizontal overflow anywhere.

- [ ] **Step 2: Full flow + leak regression**

  Run:
  ```bash
  node /tmp/opencode/tools/auth-flows.mjs
  node /tmp/opencode/tools/auth-flows.mjs --with-signup
  node /tmp/opencode/tools/leak-check.mjs --scenario all
  ```
  Expected: all PASS, zero unexpected console errors.

- [ ] **Step 3: Static hygiene checks**

  - Verify converted files (`app/login/LoginClient.js`, `app/signup/SignupClient.js`, `app/forgot-password/ForgotClient.js`, `components/PasswordForm.js`) contain no legacy classes (`lg-`, `sg-`, `as-`, `ap-pw-*`, `ap-btn`, `ap-input`, `ap-banner`) except documented art classes in `auth-art.css` usage.
  - Verify `components/ui/` primitives use `cn`/`cva` and tokens only; no hardcoded brand colors/icons in converted components beyond art/token values preserved from baseline.
  - Verify `/orig/fonts/*` untouched and present; legacy CSS deletion not performed.
  - Verify dev server log clean (`grep -iE 'error|warn.*css' /tmp/next-dev.log` shows no build/PostCSS errors) and no unintended files (`tests/` only tooling tests).

- [ ] **Step 4: Write handoff report**

  In `/tmp/opencode/parity/notes/milestone-1-report.md` list: changed/created files, test commands + results, parity metrics summary, any pre-existing quirks observed, token/primitive inventory now available for next milestone (`Components: Button, IconButton, Input, Field, Card, Alert; tokens; parity/leak scripts`), and recommended next plan Milestone 2.
