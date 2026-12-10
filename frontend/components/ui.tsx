// Small presentational building blocks shared by every page.
// These are Server Components (no "use client"): they render to HTML on the
// server and ship no JavaScript to the browser.

import type { ReactNode } from "react";
import type { StrategyStatus } from "@/lib/types";

export function PageHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export function Card({
  title,
  right,
  children,
  className = "",
}: {
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-line bg-surface ${className}`}>
      {title && (
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-sm font-medium">{title}</h2>
          {right}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

// A single headline number with a label, e.g. "Total P&L  +$4,210.55".
export function Stat({
  label,
  value,
  sub,
  valueClass = "",
}: {
  label: string;
  value: string;
  sub?: ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="rounded-lg border border-line bg-surface px-5 py-4">
      <div className="text-xs uppercase tracking-wide text-muted">{label}</div>
      <div className={`num mt-2 text-2xl font-medium ${valueClass}`}>{value}</div>
      {sub && <div className="num mt-1 text-xs text-muted">{sub}</div>}
    </div>
  );
}

const STATUS_STYLE: Record<StrategyStatus, { dot: string; label: string }> = {
  live: { dot: "bg-gain", label: "Live" },
  paused: { dot: "bg-warn", label: "Paused" },
  backtest: { dot: "bg-muted", label: "Backtest only" },
};

export function StatusBadge({ status }: { status: StrategyStatus }) {
  const s = STATUS_STYLE[status];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-xs text-muted">
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function SideBadge({ side }: { side: "buy" | "sell" }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-xs font-medium uppercase ${
        side === "buy" ? "bg-accent/15 text-accent" : "bg-surface-2 text-muted"
      }`}
    >
      {side}
    </span>
  );
}
