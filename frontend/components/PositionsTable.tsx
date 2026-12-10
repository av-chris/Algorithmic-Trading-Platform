import { formatPct, formatUsd, pnlColor } from "@/lib/format";
import type { Position } from "@/lib/types";

export function PositionsTable({ positions }: { positions: Position[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs uppercase tracking-wide text-muted">
          <th className="pb-3 font-medium">Symbol</th>
          <th className="pb-3 text-right font-medium">Qty</th>
          <th className="pb-3 text-right font-medium">Avg price</th>
          <th className="pb-3 text-right font-medium">Last</th>
          <th className="pb-3 text-right font-medium">Market value</th>
          <th className="pb-3 text-right font-medium">Unrealized P&amp;L</th>
        </tr>
      </thead>
      <tbody className="num">
        {positions.map((p) => {
          const value = p.qty * p.lastPrice;
          const pnl = (p.lastPrice - p.avgPrice) * p.qty;
          const pnlPct = p.lastPrice / p.avgPrice - 1;
          return (
            <tr key={p.symbol} className="border-t border-line">
              <td className="py-3 font-sans font-medium">{p.symbol}</td>
              <td className="py-3 text-right">{p.qty}</td>
              <td className="py-3 text-right text-muted">{formatUsd(p.avgPrice)}</td>
              <td className="py-3 text-right">{formatUsd(p.lastPrice)}</td>
              <td className="py-3 text-right">{formatUsd(value)}</td>
              <td className={`py-3 text-right ${pnlColor(pnl)}`}>
                {formatUsd(pnl, { signed: true })}
                <span className="ml-2 text-xs opacity-80">{formatPct(pnlPct)}</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
