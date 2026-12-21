# EmotradeX

Next.js app for hiring robot plans with a peso wallet, collecting daily payouts over 200-day terms, and withdrawing to GCash, Maya, or GoTyme.

## Run locally

```bash
npm install
npm run dev
```

## Test

```bash
node --test tests/
```

## Structure

- `app/` — pages and API routes (member app, auth, admin)
- `components/` — shared desktop/mobile UI, robot canvas, Tailwind primitives
- `lib/` — finance, catalog, auth, database, HTTP helpers
- `app/styles/` — theme tokens and remaining art/motion CSS
- `docs/superpowers/` — plans and design specs
