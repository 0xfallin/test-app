# Full Tailwind Migration + Warm Palette — Design

**Date:** 2026-12-19
**Status:** Approved (user chose approach A)

## Intent

Finish the Tailwind v4 conversion for the whole EmotradeX app so that no route depends on
`public/orig/*` stylesheets or the hand-written `app/styles/{base,pages,account,admin,motion,auth-art}.css`
component classes. All styling lives in Tailwind utilities + a small token layer, and the
app uses the user-provided warm `:root` palette.

## Palette (source of truth)

```css
:root {
  --info: #4B7DBE;
  --error: #E05B5B;
  --accent: #6B4F3B;
  --border: #E0DAD6;
  --primary: #D97757;
  --success: #3AA76D;
  --surface: #F3F1EF;
  --warning: #E6A23C;
  --secondary: #F6E7DF;
  --text-muted: #B5A89C;
  --background: #FFFDFB;
  --text-primary: #2B2118;
  --text-secondary: #7A6A5B;
}
```

Dark mode derives a warm dark palette from the same hues (warm brown surfaces, terracotta
primary) and stays toggled through `data-theme="dark"` / `bota-theme`.

Tailwind theme exposes these through `@theme inline` (`bg-background`, `bg-surface`,
`bg-secondary`, `text-ink`, `text-muted`, `border-line`, `bg-primary`, `text-accent`,
`bg-success`, `bg-error`, `bg-warning`, `bg-info`, plus existing aliases).

## Scope (approved: A)

1. **Palette + tokens**: define the exact `:root` palette, remap legacy tokens + `@theme`
   aliases, warm-recolor remaining legacy CSS so every unconverted screen looks coherent.
2. **Auth**: convert `/login`, `/signup`, `/forgot-password`, shared `PasswordForm` to
   Tailwind + primitives; art keyframes live in Tailwind arbitrary animations or a minimal
   `globals.css` block (no legacy class selectors).
3. **Desktop member pages + admin**: convert all `ap-*` classes to Tailwind utilities in JSX;
   shared shell (`AppShell` desktop chrome, modals, toasts, chat, leaderboard).
4. **Mobile components**: convert every `components/mobile/*.js` screen and the mobile shell
   in `AppShell` away from legacy original classes to Tailwind utilities with the new palette.
5. **Cleanup**: remove `/orig/css/*` + `/orig/scoped.css` stylesheet links and files; delete
   `app/styles/{base,pages,account,admin,motion,auth-art}.css`; keep `tokens.css` (tokens +
   font-face) and minimal global keyframes; keep `public/orig/fonts/*`.

## Non-goals

- No logic/API/copy/route changes.
- No TypeScript migration.
- No redesign beyond the approved palette change.

## Constraints

- No git repo. Backups/notes live in `/tmp/opencode/parity/`.
- Tailwind v4 CSS-first, no preflight while legacy selectors still exist; once legacy CSS is
  fully removed, keep explicit base rules in `globals.css`.
- Logic, ids, handlers, API calls, validation copy, and responsive breakpoints preserved.
- Verify every converted area in the running dev server (`http://localhost:3000`) for no
  console errors and no horizontal overflow at `360x800`, `390x866`, `1024x768`, `1280x900`,
  `1440x900`.
