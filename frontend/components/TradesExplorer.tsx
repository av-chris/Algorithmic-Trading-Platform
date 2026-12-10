"use client";
// Client Component: the filters are interactive state (useState), which only
// exists in the browser. The table itself is the same one the dashboard uses.

import { useState } from "react";
import { formatPct, formatUsd, pnlColor } from "@/lib/format";
import type { Strategy, Trade } from "@/lib/types";
import { TradesTable } from "./TradesTable";

type SideFilter = "all" | "buy" | "sell";

export function TradesExplorer({
  trades,
  strategies,
}: {
  trades: Trade[];
  strategies: Pick<Strategy, "id" | "name">[];
}) {
  const [strategyId, setStrategyId] = useState("all");
  const [side, setSide] = useState<SideFilter>("all");

  const filtered = trades.filter(
    (t) => (strategyId === "all" || t.strategyId === strategyId) && (side === "all" || t.side === side),
  );
  const closed = filtered.filter((t) => t.pnl !== null);
  const realized = closed.reduce((sum, t) => sum + (t.pnl ?? 0), 0);
  const winRate = closed.length ? closed.filter((t) => (t.pnl ?? 0) > 0).length / closed.length : 0;

  return (
    <>
      {/* Filters sit in one row above the data */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          value={strategyId}
          onChange={(e) => setStrategyId(e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-1.5 text-sm"
        >
          <option value="all">All strategies</option>
          {strategies.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <div className="flex rounded-md border border-line bg-surface p-0.5">
          {(["all", "buy", "sell"] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => setSide(opt)}
              className={`rounded px-3 py-1 text-sm capitalize ${
                side === opt ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="num ml-auto flex gap-6 text-sm">
          <span className="text-muted">
            {filtered.length} <span className="font-sans">trades</span>
          </span>
          <span className="text-muted">
            <span className="font-sans">Win rate</span> <span className="text-fg">{formatPct(winRate, { signed: false, digits: 0 })}</span>
          </span>
          <span className="text-muted">
            <span className="font-sans">Realized</span>{" "}
            <span className={pnlColor(realized)}>{formatUsd(realized, { signed: true })}</span>
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface p-5">
        <TradesTable trades={filtered} />
      </div>
    </>
  );
}
