# Canvas 2D Original Robot Rework — Design

**Date:** 2026-12-17
**Status:** Approved by user delegation ("ikaw na bahala"); Canvas 2D direction chosen over Three.js/SVG for smoothness and originality.

## Intent

Replace the EmotradeX-derived SVG robot artwork with original characters drawn on HTML Canvas 2D. Animations must feel smoother than the current per-element SVG/CSS animations, robots must look progressively more impressive from L1 to L8, and L8 must have noticeably more interactive parts and effects than every other bot.

## Goals

- All `<Robot>` instances render an original Canvas 2D character (no EmotradeX-derived robot art in DOM).
- One shared `requestAnimationFrame` ticker for every visible robot; off-screen robots pause; device pixel ratio capped at 2; reduced-motion renders static/instant poses.
- Tap-to-part inspection keeps working with expanded zones: hand, foot, belly, head, accessory parts. Rapid taps still trigger dizzy. Keyboard Enter/Space triggers the head reaction.
- Progressive visual/behavioral richness L1 → L8: more shading/detail, more props, livelier idle motion, more interactive zones, richer FX.
- L8 (Admiral "Sovereign") has the most interactive zones (11 distinct parts / 12 hit ellipses) with unique reactions, plus a two-part combo (scepter + crown → "Royal decree!").
- Preserve wrapper classes/labels/selectors used by existing pages and flow tests (`.rb-wrap`, `.rb-<kind>`, `.rb-talk`, `.rb-act-*`, `.rb-dizzy`, `.rb-bubble`, role/aria-label).
- Replace copied robot artwork everywhere it ships: overwrite `public/robots/*.svg` with original static character avatars consistent with the Canvas cast; remove unused `components/robotSvg.js`.

## Non-goals

- Three.js / WebGL / true 3D rotation.
- Changing bot catalog names, prices, colors, layout, or copy.
- Tailwind/shadcn/anti-slop migration.
- Reworking non-robot EmotradeX UI/parity.

## Art Direction — "Toybox Guardians"

Original toy-like ceramic/plastic robots with soft gradients, glossy top-left highlights, warm rim light, big expressive eyes (no dark visor screens), and distinct silhouettes/props per level. Palette comes from `ROBOT_META[kind]`. Every level adds detail, depth, props and animation layers so the ladder visibly escalates.

| Lvl | Kind | Original concept | Interactive parts | FX / idle |
| --- | --- | --- | --- | --- |
| 1 | Sprout "Pip" | Egg-shaped mint ceramic bot, button eyes, single round antenna bulb, stubby limbs | head, belly, handL/R, footL/R, acc (antenna) | bob, blink, bulb pulse; tiny sparkles |
| 2 | Radar "Echo" | Tall round-square head, big ear dishes, antenna ping, slim body, sonar belly disc | + acc2 (ear dishes) | sonar rings, ear shimmer, blink |
| 3 | Zippy "Dart" | Teardrop courier on a single star-hub wheel, top fin, flowing scarf tails | acc (scarf), acc2 (fin), foot (wheel) | wheel rock, scarf flutter; speed lines |
| 4 | Forge "Block" | Boxy riveted furnace bot, square brow, gear shoulder, vent chimney, steel-toe boots, mitten fists | acc (gear), acc2 (chimney) | furnace glow, chimney puffs; embers/sparks |
| 5 | Volt "Jolt" | Floating diamond orb bot, coil-hand spheres, bolt antenna, orbiting energy rings, hover pods | acc (bolt), acc2 (orbit rings) | hover bob, ring orbit, core pulse; lightning arcs |
| 6 | Nova "Luma" | Hooded cosmic bot, crescent halo, ribbon cape, star brooch, star core, pointed boots | acc (cape), acc2 (halo), acc3 (brooch) | halo spin, cape wave, twinkles; shooting stars |
| 7 | Titan "Bastion" | Massive gentle golem, small helmet head, huge pauldrons/fists, exhaust stacks, furnace core | acc (stacks), acc2 (pauldrons) | heavy breathing, exhaust puffs; dust shockwave |
| 8 | Admiral "Sovereign" | Regal porcelain-faced commander, floating crown halo, layered star-embroidered mantle, jeweled scepter, star brooch, gown + boots | head, belly, handL/R, footL/R, acc (scepter), acc2 (crown), acc3/acc4 (mantle sides), acc5 (chest star) — 11 parts | sparkle orbit, crown glint, mantle sway; royal beam + star confetti + coin sparkle; combo |

## Architecture

- `components/robotCanvas/ticker.js`: module-level shared rAF ticker (`subscribe(fn) → unsubscribe`).
- `components/robotCanvas/core.js`: easing, deterministic hash/particles, transforms, shape helpers, gradient helpers, face/mood renderer, shared shadow/glow/FX helpers.
- `components/robotCanvas/botsLow.js` / `botsHigh.js`: original character drawing functions (`drawSprout`, `drawRadar`, `drawZippy`, `drawForge`, `drawVolt`, `drawNova`, `drawTitan`, `drawAdmiral`) in a 240×260 logical space. Each function handles idle motion, per-part act reactions, dizzy, sleep, hover, mood, and FX.
- `components/robotCanvas/render.js`: `drawRobot(ctx, kind, state, width, height)` scales to backing store and dispatches to the character drawer.
- `components/robotCanvas/useRobotCanvas.js`: canvas sizing (DPR cap 2), IntersectionObserver pause/resume, shared ticker subscription, reduced-motion instant draws, redraw on state change.
- `components/Robot.js`: keeps wrapper API; renders `<canvas aria-hidden>` + Motion bubble; passes live state to canvas hook; pointer coordinates passed to `useRobotPoke`.
- `components/robotParts.js`: new zone ellipses per kind in 240×260 space; `robotPartAt(kind, x, y)` for 2D hit testing; `robotAnimPart`; expanded per-kind reactions (accessory parts, extra parts, Admiral combo).
- `components/useRobotPoke.js`: tap handling through `robotPartAt`; Admiral scepter+crown combo detection within 1.8s; dizzy on 4 taps within 1.4s; exposes `stamp`/`comboAt`.
- `public/robots/<kind>.svg`: original static avatar SVGs matching the Canvas cast (used by existing avatar `<img>` spots and now serving as non-interactive thumbnails where already used).

## Rendering State

`state = { act, actAt, mood, dizzy, combo, comboAt, sleep, hover, reduce, stamp }`. Drawers compute `p = clamp((now - actAt)/duration)` and apply pose transforms only to the tapped part; idle motion uses `now`. `mood` comes from the active reaction bubble; `dizzy` overlays wobble + orbiting stars + spiral eyes; `sleep` closes eyes and adds Zzz; `hover` adds a subtle anticipatory lean/glow.

## Interaction Rules

- Wrapper keeps role `button` when `talk`, `img` otherwise; `aria-label` lists parts (L8 mentions crown/scepter/mantle/star).
- Pointer down maps client coordinates to 240×260 logical coordinates using wrapper rect, then tests zone ellipses in list order (small/front parts first) with fallback by vertical fraction.
- Keyboard Enter/Space triggers head reaction.
- Rapid taps (≥4 within 1.4s) → dizzy ("Eek, I'm dizzy!").
- Admiral combo: tap scepter (`acc`) + crown (`acc2`) in either order within 1.8s → `combo` state, "Royal decree!" bubble (2.6s), crown+scepter+mantle flourish, beam and star/confetti particles.
- `Robot` stops click propagation on interactive robots so showroom cards do not navigate when poking a robot.

## Performance / Accessibility Constraints

- Single shared rAF loop; no per-robot rAF loops.
- `IntersectionObserver` pauses off-screen canvases (rootMargin 80px).
- DPR = `min(devicePixelRatio || 1, 2)`; backing store sized from the `size` prop.
- `prefers-reduced-motion`: no continuous ticker; draw once on mount and on state changes with static/instant reaction pose.
- Canvas is `aria-hidden="true"`; wrapper carries accessible name/role, bubble has `role="status"`.
- No WebGL, no new npm dependencies.

## Testing / Verification

- New Playwright check script (`/tmp/opencode/tools/test-robot-canvas.mjs`): canvas present and non-blank for all 8 kinds; distinct kind renderings; tap each zone center triggers matching `rb-act-*` class + bubble; rapid taps → dizzy; Admiral combo; keyboard; showroom card tap does not navigate; offscreen pause (ticker count) and DPR cap; screenshots home/showroom/detail/sheet/login.
- Update existing `/tmp/opencode/tools/test-detail-interactions.mjs` to tap zone centers from `ROBOT_ZONES`.
- Rerun `/tmp/opencode/tools/test-robot-poke.mjs`, `/tmp/opencode/tools/test-flows.mjs` (48/48), build + restart + screenshots; compare detail layout metrics unchanged.
