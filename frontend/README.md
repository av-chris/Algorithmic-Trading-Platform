# Frontend (Phase 1: scaffold with mock data)

Next.js (App Router) + TypeScript + Tailwind CSS. No backend yet: every number on
screen comes from `lib/mock-data.ts`.

## Run it (PowerShell)

```powershell
cd frontend
npm install
npm run dev
```

Then open http://localhost:3000.

## How it's organized

```
app/                      Routes: each folder with a page.tsx is a URL
  layout.tsx              Shell around every page (sidebar + main area)
  globals.css             Design tokens (colors, fonts) - change the look here
  page.tsx                /            Dashboard
  strategies/page.tsx     /strategies  Strategy cards
  strategies/[id]/page.tsx /strategies/sma-crossover etc. Backtest report
  trades/page.tsx         /trades      Trade history with filters
components/
  ui.tsx                  Card, Stat, PageHeader, badges
  LineChart.tsx           Hand-rolled SVG chart with hover tooltip (no chart library)
  Sparkline.tsx           Mini trend line for cards
  PositionsTable.tsx, TradesTable.tsx, TradesExplorer.tsx
  Sidebar.tsx             Navigation
lib/
  types.ts                Data shapes (the future API contract)
  mock-data.ts            Seeded fake data, identical on every load
  metrics.ts              Drawdown, Sharpe, monthly returns from an equity curve
  format.ts               Number/date formatting
```

**Server vs Client Components.** Files without `"use client"` render on the server
and send plain HTML. Only components that need the browser (mouse hover, `useState`,
reading the URL) are marked `"use client"`: `LineChart`, `TradesExplorer`, `Sidebar`.

**Swapping in real data (Phase 4).** Pages import from `lib/mock-data.ts`. When the
FastAPI backend exists, replace those imports with API calls that return the same
types from `lib/types.ts`, and the components stay as they are.
