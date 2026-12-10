// Strategies: one card per strategy with its backtest headline numbers.
import Link from "next/link";
import { Sparkline } from "@/components/Sparkline";
import { PageHeader, StatusBadge } from "@/components/ui";
import { formatNumber, formatPct, pnlColor } from "@/lib/format";
import { strategies } from "@/lib/mock-data";

export default function StrategiesPage() {
  return (
    <>
      <PageHeader
        title="Strategies"
        subtitle="Backtest results over the last year, $10,000 starting capital each"
        right={
          // Placeholder: creating strategies arrives with the API in a later phase.
          <button
            disabled
            title="Coming in a later phase"
            className="cursor-not-allowed rounded-md border border-line px-3 py-1.5 text-sm text-muted"
          >
            + New strategy
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {strategies.map((s) => (
          <Link
            key={s.id}
            href={`/strategies/${s.id}`}
            className="group flex flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent/60"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-medium group-hover:text-accent">{s.name}</h2>
              <StatusBadge status={s.status} />
            </div>
            <p className="mt-2 text-sm text-muted">{s.description}</p>

            <div className="mt-4">
              <Sparkline data={s.equity} height={56} />
            </div>

            <dl className="mt-4 grid grid-cols-4 gap-2 border-t border-line pt-4">
              <Metric label="Return" value={formatPct(s.metrics.totalReturn, { digits: 1 })} className={pnlColor(s.metrics.totalReturn)} />
              <Metric label="Sharpe" value={formatNumber(s.metrics.sharpe)} />
              <Metric label="Max DD" value={formatPct(s.metrics.maxDrawdown, { digits: 1 })} />
              <Metric label="Win rate" value={formatPct(s.metrics.winRate, { signed: false, digits: 0 })} />
            </dl>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {s.symbols.map((sym) => (
                <span key={sym} className="rounded bg-surface-2 px-1.5 py-0.5 text-xs text-muted">
                  {sym}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

function Metric({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wide text-muted">{label}</dt>
      <dd className={`num mt-0.5 text-sm ${className}`}>{value}</dd>
    </div>
  );
}
