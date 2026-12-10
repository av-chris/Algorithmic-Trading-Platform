# Working on this repo

Algorithmic paper-trading platform, built in strict phases (one new technology at a time).
Don't add tools from a later phase early; flag it if a step needs two new things at once.

## How work is delegated (efficiency first)

The owner cares about token efficiency more than speed. So:

- **Default: one session does the whole task, start to finish, with no subagents.**
  Every subagent starts cold and re-reads context, so splitting usually costs more in total.
- **Pick the cheapest model that can do the job well.** Sonnet for routine work (UI, following an
  existing pattern, small features and fixes). Opus only for design decisions, schema and API
  shape, and tricky bugs (async, concurrency, data correctness). Haiku for pure lookups.
- **The one exception:** if an Opus session faces a large chunk of routine building, it may hand
  that chunk to one `implementer` (Sonnet) with a precise spec, because Sonnet doing the bulk
  costs less than Opus doing it. One at a time, not in parallel.
- `scout` (Haiku) only when a lookup would otherwise mean reading many large files.
- The lead reviews every diff, runs the pre-push checks itself, and is the only one that pushes.
- If work was delegated, tell the owner briefly how and why: he is learning from it.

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
