# Canvas 2D Original Robots Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native execution chosen by user delegation) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Workspace is not a git repo; skip commit steps.

**Goal:** Replace extracted SVG robots with original Canvas 2D characters that animate smoothly, escalate in polish from L1 to L8, and give L8 the most interactive parts.

**Architecture:** Shared rAF ticker drives `<canvas>` drawings rendered from a 240×260 logical space by per-kind character functions. `Robot` keeps its wrapper/bubble API and routes pointer hits to `robotParts.robotPartAt`, while `useRobotPoke` adds Admiral's scepter+crown combo. Static avatar SVGs in `public/robots/` are replaced with original art matching the new cast.

**Tech Stack:** Next.js 16, React 19, `motion/react` (bubble only), Canvas 2D, Playwright verification scripts in `/tmp/opencode/tools`.

**Spec:** `docs/superpowers/specs/2026-12-17-canvas-robot-rework-design.md`

## Global Constraints

- No Three.js/WebGL or new npm dependencies.
- Preserve existing wrapper selectors/classes: `.rb-wrap`, `.rb-<kind>`, `.rb-talk`, `.rb-act-<part>`, `.rb-dizzy`, `.rb-bubble`, role/aria-label.
- Keep desktop `ap-*` UI and mobile original layout untouched; all 48 `/tmp/opencode/tools/test-flows.mjs` checks must pass.
- After every build run `/tmp/opencode/tools/restart-clone.sh` before browser tests.
- Canvas DPR capped at 2; off-screen canvases paused; one shared rAF loop; reduced-motion static.
- L8 Admiral must have strictly more distinct interactive parts and unique reactions than L1–L7, plus scepter+crown combo.
- No EmotradeX-derived robot artwork remains rendered (`components/robotSvg.js` removed; `public/robots/*.svg` overwritten with original avatars).

## Review Focus

- Pointer/touch coordinates on scaled canvases (DPR 2, tiny 24px chip vs 220px hero) must map to the correct zone even after scroll/layout changes.
- Interactive robot taps inside showroom cards/more-bot links must not navigate while non-robot card areas still navigate.
- Dizzy/act timers must not leave stale state when rapidly switching parts or unmounting routes.
- Canvas must remain readable at tiny sizes (24px chips, 40px prev/next) and non-blank at first paint before the ticker starts.
- Reduced-motion and background tabs must not animate continuously or throw when observers/ticker are unavailable.

---

### Task 1: Canvas engine foundation + Robot integration (no art yet)

**Files:**
- Create: `components/robotCanvas/ticker.js`, `components/robotCanvas/core.js`, `components/robotCanvas/render.js` (temporary simple drawing), `components/robotCanvas/useRobotCanvas.js`
- Modify: `components/Robot.js`, `components/robotParts.js` (add `robotPartAt`), `components/useRobotPoke.js` (pointer coordinates)

**Interfaces:**
- `ticker.js`: `subscribe(cb: (nowMs:number)=>void): () => void`
- `core.js`: `clamp`, `lerp`, `hash`, `easeOutCubic`, `easeOutBack`, `withPose(ctx, pivotX, pivotY, {x,y,rot,scale}, fn)`, shape/gradient/mood helpers.
- `render.js`: `drawRobot(ctx, kind, state, width, height)`; state `{ act, actAt, mood, dizzy, combo, comboAt, sleep, hover, reduce, stamp }`.
- `useRobotCanvas(canvasRef, wrapRef, state, size, kind)`: sets backing store (DPR≤2), draws immediately on mount/state/size change, subscribes shared ticker when visible && !reduce.
- `robotParts.js`: `robotPartAt(kind, nx, ny): part|null` (normalized 0..1 from wrapper rect).

- [ ] Write failing test script `/tmp/opencode/tools/test-robot-canvas.mjs` asserting: on `/app` and `/app/bots/sprout` `.rb-wrap canvas` exists, canvas pixel data non-blank, no `.rb-svg` inside robot wrappers, canvas width === round(size * min(dpr,2)).
- [ ] Run script against current server → fails (no canvas / `.rb-svg` present).
- [ ] Implement ticker/core/useRobotCanvas/render stub + Robot canvas swap + robotPartAt; keep bubble Motion and wrapper classes.
- [ ] Build, restart, rerun test → passes canvas/DPR assertions.

### Task 2: L1–L4 original characters

**Files:**
- Create: `components/robotCanvas/botsLow.js`
- Modify: `components/robotCanvas/render.js` (dispatch low kinds)

**Interfaces:**
- Exports `drawSprout`, `drawRadar`, `drawZippy`, `drawForge` with signature `(ctx, state, now)` drawing inside logical 240×260 space (caller already scaled).

- [ ] Add pixel-distinctness assertions for L1–L4 to test script (center crop differs, non-blank); screenshots `robot-{sprout,radar,zippy,forge}.png`.
- [ ] Implement four original characters matching the design table with part reactions, idle, mood faces, dizzy, sleep, FX.
- [ ] Run test → passes; inspect screenshots for quality and adjust.

### Task 3: L5–L8 original characters (progressive richness, L8 richest)

**Files:**
- Create: `components/robotCanvas/botsHigh.js`
- Modify: `components/robotCanvas/render.js` (dispatch high kinds)

**Interfaces:**
- Exports `drawVolt`, `drawNova`, `drawTitan`, `drawAdmiral` same signature.

- [ ] Add assertions: all 8 centers unique; L8 renders extra sparkle pixels; screenshots for each kind.
- [ ] Implement Volt, Nova, Titan, Admiral per design table; Admiral includes crown halo, mantle sides, scepter, star brooch, gown, richer gradients/details, royal combo + beam/star/coin FX.
- [ ] Run test + inspect screenshots; refine until stylistically consistent and visibly escalating L1→L8.

### Task 4: Expanded zones, reactions, combo & input

**Files:**
- Modify: `components/robotParts.js`, `components/useRobotPoke.js`, `components/Robot.js`
- Test: `/tmp/opencode/tools/test-robot-canvas.mjs`, update `/tmp/opencode/tools/test-detail-interactions.mjs`

**Interfaces:**
- `ROBOT_ZONES[kind]`: `[part, cx, cy, rx, ry]` ellipses matching artwork; L8 has parts `head, belly, handL, handR, footL, footR, acc, acc2, acc3, acc4, acc5`.
- `robotReaction(kind, part) → { mood, text }`; unique part reactions for extras; L8 unique per-part lines.
- `useRobotPoke(kind)` returns `{ act, bubble, dizzy, combo, stamp, comboAt, trigger, onPointerDown, onKeyDown }`; `onPointerDown` uses rect→logical mapping + `robotPartAt`; Admiral combo detects `acc`+`acc2` within 1800ms; rapid 4 taps within 1400ms → dizzy.
- Wrapper adds `rb-combo` when combo active.

- [ ] Extend test: loop every zone ellipse center per kind, assert `rb-act-*` + non-empty bubble; L8 combo sequence produces combo class + "Royal decree!"; dizzy after 4 rapid taps; keyboard Enter on wrapper; showroom card tap via canvas keeps URL; non-robot card area navigates.
- [ ] Implement zones/reactions/combo/input; run tests → pass.
- [ ] Update detail interaction test to use zone centers; run → all taps/combo/dizzy pass.

### Task 5: Performance, accessibility & route integration

**Files:**
- Modify: `components/robotCanvas/useRobotCanvas.js` (IntersectionObserver, reduced motion, hidden-tab handling)
- Test: `/tmp/opencode/tools/test-robot-canvas.mjs`

- [ ] Add checks: offscreen showroom cards stop subscribing (expose debug counter on window or inspect via injected rAF spy); `prefers-reduced-motion` page draws static without continuous ticker; DPR capped at 2 with deviceScaleFactor 3 context.
- [ ] Implement/polish pause/resume + reduced-motion instant draws; verify tests.
- [ ] Check all Robot usages (home, showroom, detail, sheet, login, signup, desktop pages) render correctly; fix CSS only if canvas sizing/bubble breaks.

### Task 6: Original avatar SVGs, cleanup & full regression

**Files:**
- Overwrite: `public/robots/{sprout,radar,zippy,forge,volt,nova,titan,admiral}.svg` with original static avatars matching new cast.
- Delete: `components/robotSvg.js`.
- Verify: `/tmp/opencode/tools/test-robot-poke.mjs`, `/tmp/opencode/tools/test-detail-interactions.mjs`, `/tmp/opencode/tools/test-flows.mjs`, `/tmp/opencode/tools/snap-bot-detail.mjs`, `/tmp/opencode/tools/clone-mobile.mjs`.

- [ ] Author original 8 avatar SVGs (240×260 viewBox) matching canvas characters; verify no `rb_R_`/EmotradeX art remains in them.
- [ ] Remove `components/robotSvg.js`; grep no imports.
- [ ] Build, restart, run all regression scripts → robot checks pass, detail layout metrics unchanged, desktop `test-flows.mjs` 48/48.
- [ ] Regenerate screenshots (`clone-mobile`, showroom, detail, login) and inspect mobile/home/bots/detail visually; record results.
