// Mock data for Phase 1. Everything the UI shows comes from this file.
//
// The numbers are generated, not real: a seeded random walk, so they look like
// market data but come out identical on every render (no Math.random()).
// In Phase 4 these exports get replaced by calls to the FastAPI backend.

import { curveMetrics } from "./metrics";
import type { EquityPoint, Position, Strategy, Trade } from "./types";

// ---- Deterministic random numbers -----------------------------------------
// mulberry32: a tiny seeded PRNG. Same seed in = same sequence out.
function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Approximate normal distribution from two uniforms (Box-Muller).
function gaussian(rand: () => number) {
  const u = 1 - rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ---- Trading calendar -----------------------------------------------------
// Weekdays only (ignores market holidays, fine for mock data).
function tradingDays(startIso: string, count: number): string[] {
  const days: string[] = [];
  const d = new Date(`${startIso}T00:00:00Z`);
  while (days.length < count) {
    const dow = d.getUTCDay();
    if (dow !== 0 && dow !== 6) days.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return days;
}

const DAYS = tradingDays("2025-12-10", 252); // ~1 trading year

// Geometric random walk: each day equity *= (1 + drift + vol * noise).
function equityCurve(
  seed: number,
  start: number,
  dailyDrift: number,
  dailyVol: number,
): EquityPoint[] {
  const rand = seededRandom(seed);
  let equity = start;
  return DAYS.map((date, i) => {
    if (i > 0) equity *= 1 + dailyDrift + dailyVol * gaussian(rand);
    return { date, equity: Math.round(equity * 100) / 100 };
  });
}

// ---- Strategies -----------------------------------------------------------
// Each strategy gets its own generated backtest curve. Return, Sharpe and
// drawdown are computed from that curve so the cards and charts always agree;
// trade-level stats (win rate etc.) are just typed in.
type StrategyInput = Omit<Strategy, "metrics" | "equity"> & {
  curve: EquityPoint[];
  tradeStats: Pick<Strategy["metrics"], "winRate" | "profitFactor" | "trades">;
};

function makeStrategy({ curve, tradeStats, ...rest }: StrategyInput): Strategy {
  return {
    ...rest,
    equity: curve,
    metrics: { ...curveMetrics(curve), ...tradeStats },
  };
}

export const strategies: Strategy[] = [
  makeStrategy({
    id: "sma-crossover",
    name: "SMA Crossover",
    description:
      "Buys when the 20-day moving average crosses above the 50-day, sells when it crosses back below.",
    symbols: ["SPY", "QQQ"],
    params: { fastWindow: 20, slowWindow: 50, fees: "0.1%" },
    status: "live",
    curve: equityCurve(7, 10_000, 0.0007, 0.009),
    tradeStats: { winRate: 0.58, profitFactor: 1.71, trades: 46 },
  }),
  makeStrategy({
    id: "rsi-mean-reversion",
    name: "RSI Mean Reversion",
    description:
      "Buys when 14-day RSI drops below 30 (oversold), exits when it climbs back above 55.",
    symbols: ["AAPL", "MSFT", "NVDA"],
    params: { rsiWindow: 14, entryBelow: 30, exitAbove: 55 },
    status: "paused",
    curve: equityCurve(21, 10_000, 0.0004, 0.011),
    tradeStats: { winRate: 0.64, profitFactor: 1.38, trades: 81 },
  }),
  makeStrategy({
    id: "momentum-breakout",
    name: "Momentum Breakout",
    description:
      "Enters on a close above the 55-day high, trails a stop at 2x ATR below price.",
    symbols: ["TSLA", "AMD"],
    params: { lookback: 55, atrMultiple: 2 },
    status: "backtest",
    curve: equityCurve(99, 10_000, -0.0001, 0.016),
    tradeStats: { winRate: 0.39, profitFactor: 0.91, trades: 29 },
  }),
];

export function getStrategy(id: string): Strategy | undefined {
  return strategies.find((s) => s.id === id);
}

// ---- Account (the live paper account, all strategies combined) ------------
export const accountEquity: EquityPoint[] = equityCurve(3, 100_000, 0.0005, 0.007);

// The benchmark you compare against: just holding SPY over the same period.
export const benchmarkEquity: EquityPoint[] = equityCurve(5, 100_000, 0.0004, 0.01);

export const startingCash = 100_000;

export const positions: Position[] = [
  { symbol: "SPY", qty: 40, avgPrice: 571.2, lastPrice: 598.44, strategyId: "sma-crossover" },
  { symbol: "QQQ", qty: 25, avgPrice: 498.1, lastPrice: 512.73, strategyId: "sma-crossover" },
  { symbol: "AAPL", qty: 60, avgPrice: 231.5, lastPrice: 226.18, strategyId: "rsi-mean-reversion" },
  { symbol: "NVDA", qty: 35, avgPrice: 142.8, lastPrice: 151.02, strategyId: "rsi-mean-reversion" },
  { symbol: "MSFT", qty: 18, avgPrice: 441.0, lastPrice: 436.55, strategyId: "rsi-mean-reversion" },
];

// ---- Trade history --------------------------------------------------------
// Pairs of buy -> sell round trips, newest first.
function makeTrades(): Trade[] {
  const rand = seededRandom(42);
  const pool: { symbol: string; strategyId: string; price: number }[] = [
    { symbol: "SPY", strategyId: "sma-crossover", price: 580 },
    { symbol: "QQQ", strategyId: "sma-crossover", price: 500 },
    { symbol: "AAPL", strategyId: "rsi-mean-reversion", price: 228 },
    { symbol: "MSFT", strategyId: "rsi-mean-reversion", price: 438 },
    { symbol: "NVDA", strategyId: "rsi-mean-reversion", price: 145 },
    { symbol: "TSLA", strategyId: "momentum-breakout", price: 340 },
    { symbol: "AMD", strategyId: "momentum-breakout", price: 160 },
  ];
  const trades: Trade[] = [];
  let dayIdx = 10;
  let n = 1;
  while (dayIdx < DAYS.length - 6) {
    const pick = pool[Math.floor(rand() * pool.length)];
    const qty = 5 + Math.floor(rand() * 40);
    const entry = pick.price * (1 + 0.05 * gaussian(rand));
    const exit = entry * (1 + 0.012 + 0.04 * gaussian(rand));
    const hold = 2 + Math.floor(rand() * 5);
    trades.push({
      id: `T${String(n++).padStart(4, "0")}`,
      date: DAYS[dayIdx],
      symbol: pick.symbol,
      side: "buy",
      qty,
      price: round2(entry),
      pnl: null,
      strategyId: pick.strategyId,
    });
    trades.push({
      id: `T${String(n++).padStart(4, "0")}`,
      date: DAYS[dayIdx + hold],
      symbol: pick.symbol,
      side: "sell",
      qty,
      price: round2(exit),
      pnl: round2((exit - entry) * qty),
      strategyId: pick.strategyId,
    });
    dayIdx += 3 + Math.floor(rand() * 6);
  }
  return trades.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function round2(x: number) {
  return Math.round(x * 100) / 100;
}

export const trades: Trade[] = makeTrades();
