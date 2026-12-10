// Trades: full history of fills, filterable by strategy and side.
import { TradesExplorer } from "@/components/TradesExplorer";
import { PageHeader } from "@/components/ui";
import { strategies, trades } from "@/lib/mock-data";

export default function TradesPage() {
  return (
    <>
      <PageHeader title="Trades" subtitle="Every paper fill, newest first" />
      {/* Only pass what the client needs: ids and names, not whole equity curves. */}
      <TradesExplorer trades={trades} strategies={strategies.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
