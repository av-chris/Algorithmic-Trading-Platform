# Working on this repo

Algorithmic paper-trading platform, built in strict phases (one new technology at a time).
Don't add tools from a later phase early; flag it if a step needs two new things at once.

## How work is delegated

The session you talk to is the lead (architect / PM). For each request it decides whether to
do the work itself or split it across subagents, and which model each piece needs.
The owner has asked for this, so the lead may spawn subagents without asking first.

- **Do it yourself** when the task is small, touches one or two files, or each step depends on the last.
  Spawning has a cost: every subagent starts cold and re-reads context.
- **`scout` (Haiku)** for lookups: where is X, what does this doc say, summarize this error.
- **`implementer` (Sonnet)** for well-specified building that follows an existing pattern.
  Run several in parallel only when their tasks touch different files (e.g. separate pages).
  Give each one a precise spec: files to touch, types to use, done criteria.
- **Keep for the lead (Opus)**: design decisions, schema and API shape, tricky bugs
  (async, concurrency, data correctness), reviewing and integrating subagent output.
- Never more than 3 subagents at once. The lead reviews every diff, runs the pre-push
  checks itself, and is the only one that commits and pushes.
- Tell the owner at the end how the work was split and why, briefly: he is learning from it.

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
