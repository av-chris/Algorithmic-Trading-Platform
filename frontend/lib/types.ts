// Shapes of the data the UI renders.
// When the backend exists (Phase 4), the API responses should match these types,
// so the components won't need to change: only where the data comes from.

export type EquityPoint = {
  date: string; // ISO date, e.g. "2026-03-14"
  equity: number; // total account value in dollars
};

export type Position = {
  symbol: string;
  qty: number;
  avgPrice: number;
  lastPrice: number;
  strategyId: string;
};

export type Trade = {
  id: string;
  date: string;
  symbol: string;
  side: "buy" | "sell";
  qty: number;
  price: number;
  pnl: number | null; // realized P&L, only on closing (sell) trades
  strategyId: string;
};

export type StrategyStatus = "live" | "paused" | "backtest";

export type BacktestMetrics = {
  totalReturn: number; // 0.18 = +18%
  cagr: number;
  sharpe: number;
  sortino: number;
  maxDrawdown: number; // negative, e.g. -0.12 = -12%
  winRate: number; // 0..1
  profitFactor: number;
  trades: number;
};

export type Strategy = {
  id: string;
  name: string;
  description: string;
  symbols: string[];
  params: Record<string, number | string>;
  status: StrategyStatus;
  metrics: BacktestMetrics;
  equity: EquityPoint[]; // backtest equity curve
};
