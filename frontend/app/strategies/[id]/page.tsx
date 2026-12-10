// Strategy detail: full backtest report for one strategy.
// [id] in the folder name makes this a dynamic route: /strategies/sma-crossover etc.
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Legend, LineChart, type Series } from "@/components/LineChart";
import { TradesTable } from "@/components/TradesTable";
import { Card, PageHeader, Stat, StatusBadge } from "@/components/ui";
import { formatNumber, formatPct, pnlColor } from "@/lib/format";
import { drawdownSeries, monthlyReturns } from "@/lib/metrics";
import { getStrategy, strategies, trades } from "@/lib/mock-data";

// Tells Next.js every id up front, so each page is built ahead of time.
export function generateStaticParams() {
  return strategies.map((s) => ({ id: s.id }));
}

// The page itself doesn't read the URL. It renders the parts that are the same
// for every strategy (the back link) and hands the `params` promise, un-awaited,
// to <StrategyReport> inside a <Suspense> boundary. Why: Next.js prefetches one
// shared "shell" for this route and reuses it for every /strategies/<id> link.
// Reading params at the top would tie that shell to a single id, so navigation
// couldn't be instant. Inside Suspense, the shell shows <ReportSkeleton /> and the
// id-specific report streams in right after.
export default function StrategyPage({ params }: PageProps<"/strategies/[id]">) {
  return (
    <>
      <Link href="/strategies" className="text-sm text-muted hover:text-fg">
        ← Strategies
      </Link>
      <Suspense fallback={<ReportSkeleton />}>
        <StrategyReport params={params} />
      </Suspense>
    </>
  );
}

async function StrategyReport({ params }: Pick<PageProps<"/strategies/[id]">, "params">) {
  const { id } = await params;
  const strategy = getStrategy(id);
  if (!strategy) notFound();

  const m = strategy.metrics;
  const equity: Series[] = [
    {
      name: "Equity",
      color: "var(--color-accent)",
      data: strategy.equity.map((p) => ({ date: p.date, value: p.equity })),
    },
  ];
  const drawdown: Series[] = [
    {
      name: "Drawdown",
      color: "var(--color-loss)",
      area: true,
      data: drawdownSeries(strategy.equity).map((p) => ({ date: p.date, value: p.equity })),
    },
  ];
  const strategyTrades = trades.filter((t) => t.strategyId === strategy.id);

  return (
    <>
      <div className="mt-3">
        <PageHeader
          title={strategy.name}
          subtitle={strategy.description}
          right={<StatusBadge status={strategy.status} />}
        />
      </div>

      {/* Parameters: what you'd tweak in Phase 10's no-code editor */}
      <div className="-mt-2 mb-6 flex flex-wrap gap-2">
        {Object.entries(strategy.params).map(([k, v]) => (
          <span key={k} className="rounded-md border border-line bg-surface px-2 py-1 text-xs">
            <span className="text-muted">{k}</span> <span className="num">{v}</span>
          </span>
        ))}
        {strategy.symbols.map((sym) => (
          <span key={sym} className="rounded-md bg-surface-2 px-2 py-1 text-xs text-muted">
            {sym}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total return" value={formatPct(m.totalReturn)} valueClass={pnlColor(m.totalReturn)} sub={`CAGR ${formatPct(m.cagr)}`} />
        <Stat label="Sharpe ratio" value={formatNumber(m.sharpe)} sub={`Sortino ${formatNumber(m.sortino)}`} />
        <Stat label="Max drawdown" value={formatPct(m.maxDrawdown)} valueClass="text-loss" />
        <Stat
          label="Win rate"
          value={formatPct(m.winRate, { signed: false, digits: 0 })}
          sub={`${m.trades} trades · profit factor ${formatNumber(m.profitFactor)}`}
        />
      </div>

      <Card title="Equity curve" right={<Legend series={equity} />} className="mt-6">
        <LineChart series={equity} height={280} />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Drawdown" right={<span className="text-xs text-muted">% below previous peak</span>}>
          <LineChart series={drawdown} height={200} format="pct" />
        </Card>
        <Card title="Monthly returns">
          <MonthlyReturns curve={strategy.equity} />
        </Card>
      </div>

      <Card title={`Trades (${strategyTrades.length})`} className="mt-6">
        {strategyTrades.length > 0 ? (
          <TradesTable trades={strategyTrades.slice(0, 12)} showStrategy={false} />
        ) : (
          <p className="text-sm text-muted">No trades yet.</p>
        )}
      </Card>
    </>
  );
}

// Grey placeholder blocks shaped like the real report, so nothing jumps around
// when the content arrives.
function ReportSkeleton() {
  const block = "animate-pulse rounded-lg border border-line bg-surface";
  return (
    <div className="mt-3">
      <div className="mb-6 h-14 w-2/3 animate-pulse rounded bg-surface" />
      <div className="mb-6 h-7 w-1/2 animate-pulse rounded bg-surface" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-[104px] ${block}`} />
        ))}
      </div>
      <div className={`mt-6 h-[340px] ${block}`} />
    </div>
  );
}

// Grid of months, each cell tinted by its return (green up, red down) with the
// number printed in it, so the color is never the only way to read it.
function MonthlyReturns({ curve }: { curve: Parameters<typeof monthlyReturns>[0] }) {
  const months = monthlyReturns(curve);
  const maxAbs = Math.max(...months.map((m) => Math.abs(m.ret)));
  return (
    <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
      {months.map(({ month, ret }) => {
        const strength = 0.12 + 0.5 * (Math.abs(ret) / maxAbs);
        const color = ret >= 0 ? "34 197 94" : "235 98 99"; // gain / loss as RGB
        const label = new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", {
          month: "short",
          year: "2-digit",
          timeZone: "UTC",
        });
        return (
          <div
            key={month}
            className="rounded-md px-2 py-2.5 text-center"
            style={{ background: `rgb(${color} / ${strength})` }}
          >
            <div className="text-[11px] text-fg/70">{label}</div>
            <div className="num text-sm font-medium">{formatPct(ret, { digits: 1 })}</div>
          </div>
        );
      })}
    </div>
  );
}
