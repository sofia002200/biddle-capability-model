# biddle-sim-frontend

Next.js 14 (App Router) frontend for the Biddle Capability Model simulator.
TypeScript strict mode, Tailwind CSS, custom typography (Newsreader serif
for display, IBM Plex Sans for body, JetBrains Mono for symbols).

## Local development

```bash
npm install
cp .env.local.example .env.local       # set NEXT_PUBLIC_API_URL
npm run dev
```

Runs on http://localhost:3000. The default `NEXT_PUBLIC_API_URL` points to
`http://localhost:8000` (the FastAPI backend running locally).

## Tests

```bash
npm test           # vitest — countValues parity + validation
npm run typecheck  # tsc --noEmit
npm run lint
```

The `countValues.test.ts` suite consumes
`apps/backend/tests/count_values_vectors.json` directly; if you change the
shared vector file, run both `npm test` (here) and `pytest` (backend).

## Deployment (Vercel)

```bash
vercel link
vercel env add NEXT_PUBLIC_API_URL production    # set to backend URL
vercel deploy --prod
```

Set `NEXT_PUBLIC_API_URL` to the deployed Fly.io backend URL. Set
`FRONTEND_ORIGIN` on the backend to the production Vercel domain so CORS
allows the frontend.

## Project structure

```
app/
  page.tsx               # Three-screen state machine (configure → running → complete)
  layout.tsx             # Fonts, metadata, root html
  globals.css            # Visual system (paper / ink / oxblood)
components/
  VariableRow.tsx        # Variable row with start/end/step + per-row count
  ConstantsPanel.tsx     # Collapsible k1..k9 panel + warning banner
  ScenarioCounter.tsx    # Total counter chip with semantic band
  AgreementCheckbox.tsx  # Required regardless of count
  ProgressScreen.tsx     # Fake-progress with cycling status messages
  CompleteScreen.tsx     # Download CSV + New simulation
  WarningBanner.tsx      # Placeholder-constants warning
lib/
  countValues.ts         # MUST match backend formula exactly
  validation.ts          # Tier-1 + Tier-2 + cross-variable
  api.ts                 # /api/simulate fetch + browser download
  types.ts               # Variable/constant defs and order
  format.ts              # Locale-stable number formatting
tests/
  countValues.test.ts    # Shared vector parity (consumes backend JSON)
  validation.test.ts
```
