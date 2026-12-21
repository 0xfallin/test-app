# Whole-App Tailwind + Motion + shadcn Conversion — Design

**Date:** 2026-12-18
**Status:** Draft — awaiting user approval
**Chosen approach:** A (page-by-page strangler), whole-app scope, exact visual parity

## Intent

Convert the entire EmotradeX app (login/signup/forgot, member mobile and desktop pages, admin, shared shell) away from the ad-hoc custom CSS + copied original stylesheets to a maintainable Tailwind CSS v4 + shadcn-style components + Motion stack, **without changing how any screen currently looks or behaves**.

Why now: the app will soon be rebranded (new icons, robots, colour template) so it should not look like a clone. Moving to token-driven utility styling and swappable component/art seams makes a future rebrand a token/asset swap instead of a CSS rewrite. Exact parity is non-negotiable; the conversion is a refactor, not a redesign.

## Goals

- Every route renders the same layout, typography, colours, spacing, states, copy, and animations as today at mobile and desktop breakpoints (light + dark).
- Styling moves to Tailwind v4 utilities plus a small token layer; interactive primitives come from local shadcn-style components in `components/ui/`; state/enter/exit animation uses `motion/react` (already installed).
- Colour theme, icon set, and robot art are centralised behind tokens/modules so a future rebrand changes them in one place.
- Memory-safe by construction: every interval, timeout, rAF, listener, observer, and in-flight fetch has cleanup; shared leaks fixed in Phase 0.
- Legacy stylesheets (`app/styles/*.css`, `public/orig/scoped.css`, `/orig/css/*`) are deleted only when no route depends on them.

## Non-goals

- No visual redesign, copy changes, route changes, API/backend changes, or data-model changes.
- No TypeScript migration (project stays `.js`/JSX; shadcn generated in JS).
- No replacing the Canvas robot implementation from the previous robot-rework spec.
- No changing the "one e-wallet + one bank" payout rules, capsule physics/flow, withdrawal filters/timeline, or desktop-only `desktop: false` mobile roots.
- No design-system demo page or component library gallery.

## Anti-goals (would mean failure)

- Any page looking visibly different before/after (including open-card animations, hover removals, sheet/modal transitions, reduced-motion behaviour).
- Leaving two competing style systems forever, or deleting `scoped.css` before the last consumer is converted.
- Hardcoding colours/icons/robot kinds inside converted components, making the future rebrand painful again.
- Introducing new timer/listener leaks while replacing old ones.

## Constraints

- Next.js 16.5.3 App Router, React 19, JavaScript only, no git repo in workspace.
- User prefers `npm run dev` running on `http://localhost:3000` so edits appear immediately; avoid `npm run build` while iterating unless needed for a final check.
- Mobile parity target is the original EmotradeX markup/CSS currently rendered through `.etx-orig`; desktop/admin parity target is the current rendered app. **Baseline everywhere is the app as currently rendered**, including app-specific additions on mobile (welcome tour, announcement bar, mobile FAB cluster, custom motion/pages styles) — not raw original markup without those additions.
- `motion` v12 exists; Tailwind/shadcn are not installed yet.
- Tailwind preflight would globally reset legacy pages, so it must not be enabled while legacy CSS is still in use.
- **Database:** Neon `clocklify` from `.env.local` is the approved test/dev database (user confirmed: "pang test talaga yan", production comes later). Parity captures and mutating flow tests may run against it; no separate PGlite database is required. Capture each route's baseline immediately before converting that route so data drift stays visible in the diff.
- **Viewport matrix:** `390x866` and `1280x900` plus `360x800` (small phones), `1024x768` (mobile/desktop breakpoint switch), and `1440x900` (desktop dock/chat) — all five widths checked per route where applicable.
- **Fonts:** Geist / Geist Mono `@font-face` rules move into the new stylesheet/token layer; font files stay under `public/orig/fonts/` (not deleted with legacy CSS). No `next/font` switch during parity work.

## Approaches considered

- **A. Page-by-page strangler (chosen):** install tooling without disturbing legacy CSS, convert one route pair at a time with before/after parity checks, remove legacy CSS at the end.
- **B. Big-bang rewrite:** rejected — too risky for exact parity, long period with no working app, unreviewable.
- **C. Hybrid (`@apply`/existing class names kept):** rejected — fastest but not a real conversion and leaves the CSS/rebrand problem in place.

## Design

### Tooling and cascade strategy

- Add Tailwind v4 via `tailwindcss` + `@tailwindcss/postcss` + `postcss.config.mjs`; CSS-first config in `app/globals.css`.
- Initially import **theme + utilities only** (`tailwindcss/theme.css`, `tailwindcss/utilities.css`) and skip preflight so unconverted routes keep their pixel-identical defaults. Add only minimal, deliberate base rules the converted screen needs; preflight is considered only after legacy CSS is gone and verified.
- Add `jsconfig.json` with `@/*` alias plus `components.json` configured for JS (`tsx: false`), Tailwind CSS file, and aliases pointing to `components/ui`.
- Add shadcn runtime deps: `class-variance-authority`, `clsx`, `tailwind-merge`, and only the Radix primitives required by converted screens (e.g. dialog, tabs, tooltip, switch) as each is first used; add `components/ui.js` (later `components/ui/utils.js`) `cn()` helper.
- Keep existing `components/ui.js` API/data helpers (or split into `components/ui/` modules only when it reduces coupling); do not duplicate business logic.

### shadcn primitives (restyled, not default-looking)

- Build local primitives in `components/ui/`: `Button`, `IconButton`, `Dialog`/`Sheet`, `Tabs`/`Segmented`, `Input`, `Field`, `Chip`/`Badge`, `Card`, `Skeleton`, `Toast`, `Switch`, `Select`/`Picker`, `Tooltip`.
- Each primitive reproduces the current EmotradeX visual exactly (sizes, radii, gradients, shadows, focus rings, dark theme) via Tailwind classes + theme tokens, with variants expressed through `cva`. Behaviour and accessibility (roles, focus, Escape, scroll lock) match the existing components.
- Primitives are presentation-only; page-specific markup stays in page components.

### Motion usage

- Use `motion/react` (`motion.*`, `AnimatePresence`, layout animations) where animation is driven by React state: accordion/details expansion, sheets/modals, toasts, tab indicators, reorder/fade-in lists, button/press feedback, hover/tap states where currently CSS transitions.
- Match current durations, easings, and spring curves (e.g. history accordion `0.4s cubic-bezier(.2,.8,.2,1)`, chevron spring; notification panel pattern); keep `prefers-reduced-motion` behaviour equivalent (`reducedMotion` / `useReducedMotion`).
- Purely decorative or physics/keyframe-heavy effects (capsule machine physics/particles/confetti, Canvas robots, complex CSS keyframe loops) stay in their existing renderer/physics or CSS `@keyframes` imported in the new stylesheet if Motion would risk visual drift. Exact parity wins over motion purity.

### Design tokens and future-rebrand seams

- Extract the original CSS custom properties from `public/orig/scoped.css`, `app/styles/base.css`, and component `.pw`/`.inb`/`.wh`/`.cc` variable scopes into a single `app/styles/tokens.css` (light + dark via `[data-theme=dark]`/`.etx-orig[data-theme=dark]`) and expose them to Tailwind through `@theme inline` (colours, radii, shadows, gradients, fonts, easing).
- Centralise seasons/accents (e.g. payout violet/gradients, notification blue, capsule palette) as named tokens; components reference semantic tokens (`bg-card`, `text-ink`, `rounded-card`, `shadow-pop`) instead of hex values.
- Keep art seams: existing `components/icons.js`, `components/mobile/msvgs.js`, `Robot`/`robotCanvas`, capsule art `/capsules/*` remain the single sources for icons/robots/art; converted components consume those modules, not inline copies. Rebrand later = swap tokens + art modules.

### Conversion workflow per route

1. **Capture baseline** at `390x866` and `1280x900` (light + dark where relevant), including default, loading/error/empty, expanded/sheet/modal, focus, hover and reduced-motion states; record key geometry (rects, computed styles, overflow, console errors).
2. Convert the route's mobile and desktop components (or shared page component) to Tailwind + shadcn primitives + Motion; keep data fetching, copy, and handlers unchanged; keep temporary legacy class names only if a still-shared primitive needs them.
3. **Verify after:** same flow/behaviour, screenshots/geometry match at both breakpoints, no console/runtime errors, no horizontal overflow, memory cleanup (timers/listeners/rAF/observers/fetch abort) in every effect; run existing flow scripts where present.
4. Remove CSS rules/classes that no longer have consumers.

### Order of work

- **Phase 0 — Foundation & shared leak fixes:** fix confirmed cleanup issues (`useApi` request abort, `CopyButton` timer, `capsuleMachine` drop timer/rAF nulling, `CapsulesMobile` cancellable waits, `WithdrawHistoryMobile` scroll/fonts timers, `PositionsMobile` rAF, `SavedToast` timer stability, `copyText` textarea cleanup); install/configure Tailwind, tokens, `cn`, baseline parity scripts. Keep dev server running.
- **Phase 1 — Primitives + simplest screens:** login, signup, forgot-password; shared form/password components.
- **Phase 2 — Member mobile+desktop routes:** account pages, withdraw history (the recently fixed accordion/hover), payout, capsules, then top up, withdraw, notifications, activity, support, download, checkin, gift code, referral, positions/bot detail, bots, home.
- **Phase 3 — Admin:** admin shell and tabs.
- **Phase 4 — Shared shell & final cleanup:** `AppShell` (desktop chrome, mobile tabbar/overlays, toasts, ripple), then delete legacy `app/styles/*.css`, `public/orig/scoped.css`, `/orig/css/*` and the stylesheet `<link>`s in layout (keeping `/orig/fonts/*` and the migrated `@font-face` rules); verify once more with preflight decision.

### Parity harness

- Add a reusable CDP screenshot/metrics script under `/tmp/opencode/tools/` (or `scripts/` if repo-appropriate) that logs into a seeded member/admin, visits each route at the five viewport widths (`360x800`, `390x866`, `1024x768`, `1280x900`, `1440x900`), waits for hydration/data, captures baseline + after screenshots, computed-style probes for key elements, overflow checks, and console errors. Runs against the Neon test database from `.env.local`; capture baselines right before each route conversion because tests may mutate data.
- Per-route baseline files live outside the repo (e.g. `/tmp/opencode/parity/...`) since no git; keep the before/after diff summary in the task notes.
- Use `http://localhost:3000` (cookie domain `localhost`) for dev CDP checks because `127.0.0.1` blocks `/_next/hmr` under dev.

## Decisions made here (builder can assume approved)

- Whole-app scope, exact current look, JS not TS, Approach A.
- Tailwind v4 CSS-first, no preflight until legacy CSS removal.
- shadcn primitives are local and restyled to EmotradeX tokens, not default shadcn visuals.
- Motion for state-driven animation; keep physics/keyframe art where parity requires.
- Memory-leak/cleanup work is Phase 0 plus a standing requirement, not a separate task.

## Left to the builder

- Exact package versions/install commands and whether any extra Radix packages are needed per primitive.
- Exact token naming and Tailwind `@theme` mapping; how many CSS variables to alias vs replace.
- The precise primitive inventory (which shadcn components get built vs small local wrappers) as long as visuals/behaviour stay identical.
- File-level splitting/renaming and whether `components/ui.js` is split.
- Page order within Phase 2 if dependencies force adjusting it.
- How to keep temporary legacy CSS scoped to unconverted pages without selector collisions.
