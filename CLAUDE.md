# Working on this repo

Algorithmic paper-trading platform, built in strict phases (one new technology at a time).
Don't add tools from a later phase early; flag it if a step needs two new things at once.

## Before pushing frontend changes (`frontend/`)

`npm run build` and `npm run lint` do NOT catch everything: Next.js reports some
problems (e.g. "Insights" about Suspense / instant navigation) only in `next dev`.
So before every push:

1. `npm run lint` and `npm run build` pass.
2. Start `npm run dev`, then in a headless browser load every route directly AND
   reach each one by clicking a link from another page (client navigation).
3. Confirm the Next.js dev overlay shows no Issues or Insights, and the browser
   console has no errors. Take screenshots of changed pages.

Read `frontend/AGENTS.md` and `frontend/node_modules/next/dist/docs/` before writing Next.js code:
this Next.js version differs from older training data. With Partial Prefetching on, never
`await params` / `searchParams` at the top of a page; pass the promise to a child inside `<Suspense>`.

## Code style

The owner is learning from this code: keep it readable, comment the "why", no needless abstractions.
