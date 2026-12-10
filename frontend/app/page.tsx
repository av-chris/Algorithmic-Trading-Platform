// Dashboard: the overview of the paper account across all strategies.
import Link from "next/link";
import { Legend, LineChart, type Series } from "@/components/LineChart";
import { PositionsTable } from "@/components/PositionsTable";
import { Sparkline } from "@/components/Sparkline";
import { TradesTable } from "@/components/TradesTable";
import { Card, PageHeader, Stat, StatusBadge } from "@/components/ui";
import { formatDate, formatPct, formatUsd, pnlColor } from "@/lib/format";
import { maxDrawdown, periodReturn } from "@/lib/metrics";
import {
  accountEquity,
  benchmarkEquity,
  positions,
  startingCash,
  strategies,
  trades,
} from "@/lib/mock-data";

export default function DashboardPage() {
  const last = accountEquity[accountEquity.length - 1];
  const prev = accountEquity[accountEquity.length - 2];
  const dayPnl = last.equity - prev.equity;
  const totalPnl = last.equity - startingCash;
  const unrealized = positions.reduce((sum, p) => sum + (p.lastPrice - p.avgPrice) * p.qty, 0);
  const benchReturn = periodReturn(benchmarkEquity, benchmarkEquity.length);

  const series: Series[] = [
    {
      name: "Account",
      color: "var(--color-accent)",
      data: accountEquity.map((p) => ({ date: p.date, value: p.equity })),
    },
    {
      name: "SPY (buy & hold)",
      color: "var(--color-benchmark)",
      dashed: true,
      data: benchmarkEquity.map((p) => ({ date: p.date, value: p.equity })),
    },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Paper account · as of ${formatDate(last.date)}`} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Account value" value={formatUsd(last.equity)} sub={`Started at ${formatUsd(startingCash)}`} />
        <Stat
          label="Today's P&L"
          value={formatUsd(dayPnl, { signed: true })}
          valueClass={pnlColor(dayPnl)}
          sub={formatPct(dayPnl / prev.equity)}
        />
        <Stat
          label="Total return"
          value={formatPct(totalPnl / startingCash)}
          valueClass={pnlColor(totalPnl)}
          sub={`SPY ${formatPct(benchReturn)} same period`}
        />
        <Stat
          label="Max drawdown"
          value={formatPct(maxDrawdown(accountEquity))}
          valueClass="text-loss"
          sub="Largest peak-to-trough drop"
        />
      </div>

      <Card title="Equity curve" right={<Legend series={series} />} className="mt-6">
        <LineChart series={series} height={300} />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card
          title="Open positions"
          right={
            <span className={`num text-xs ${pnlColor(unrealized)}`}>
              {formatUsd(unrealized, { signed: true })} unrealized
            </span>
          }
          className="lg:col-span-2"
        >
          <PositionsTable positions={positions} />
        </Card>

        <Card title="Strategies" right={<Link href="/strategies" className="text-xs text-accent hover:underline">View all</Link>}>
          <ul className="flex flex-col gap-4">
            {strategies.map((s) => (
              <li key={s.id}>
                <Link href={`/strategies/${s.id}`} className="group block">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium group-hover:text-accent">{s.name}</span>
                    <span className={`num text-sm ${pnlColor(s.metrics.totalReturn)}`}>
                      {formatPct(s.metrics.totalReturn)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3">
                    <StatusBadge status={s.status} />
                    <div className="flex-1">
                      <Sparkline data={s.equity} height={24} />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card
        title="Recent trades"
        right={<Link href="/trades" className="text-xs text-accent hover:underline">View all</Link>}
        className="mt-6"
      >
        <TradesTable trades={trades.slice(0, 6)} />
      </Card>
    </>
  );
}
