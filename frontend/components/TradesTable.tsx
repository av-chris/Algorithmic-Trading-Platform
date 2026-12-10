import { formatDate, formatUsd, pnlColor } from "@/lib/format";
import { getStrategy } from "@/lib/mock-data";
import type { Trade } from "@/lib/types";
import { SideBadge } from "./ui";

export function TradesTable({
  trades,
  showStrategy = true,
}: {
  trades: Trade[];
  showStrategy?: boolean;
}) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs uppercase tracking-wide text-muted">
          <th className="pb-3 font-medium">Date</th>
          <th className="pb-3 font-medium">Symbol</th>
          <th className="pb-3 font-medium">Side</th>
          {showStrategy && <th className="pb-3 font-medium">Strategy</th>}
          <th className="pb-3 text-right font-medium">Qty</th>
          <th className="pb-3 text-right font-medium">Price</th>
          <th className="pb-3 text-right font-medium">Realized P&amp;L</th>
        </tr>
      </thead>
      <tbody>
        {trades.map((t) => (
          <tr key={t.id} className="border-t border-line hover:bg-surface-2/50">
            <td className="py-2.5 text-muted">{formatDate(t.date)}</td>
            <td className="py-2.5 font-medium">{t.symbol}</td>
            <td className="py-2.5">
              <SideBadge side={t.side} />
            </td>
            {showStrategy && (
              <td className="py-2.5 text-muted">{getStrategy(t.strategyId)?.name}</td>
            )}
            <td className="num py-2.5 text-right">{t.qty}</td>
            <td className="num py-2.5 text-right">{formatUsd(t.price)}</td>
            <td className={`num py-2.5 text-right ${t.pnl === null ? "text-muted" : pnlColor(t.pnl)}`}>
              {t.pnl === null ? "—" : formatUsd(t.pnl, { signed: true })}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
