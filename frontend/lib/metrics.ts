// Calculations the UI derives from an equity curve.
// In Phase 2 the real versions of these live in the Python quant core (vectorbt);
// these are only here so the mock pages have consistent numbers.

import type { EquityPoint } from "./types";

// Drawdown at each point: how far below the running peak, as a fraction (<= 0).
export function drawdownSeries(curve: EquityPoint[]): EquityPoint[] {
  let peak = -Infinity;
  return curve.map((p) => {
    peak = Math.max(peak, p.equity);
    return { date: p.date, equity: p.equity / peak - 1 };
  });
}

export function maxDrawdown(curve: EquityPoint[]) {
  return Math.min(...drawdownSeries(curve).map((p) => p.equity));
}

// Return over the last `days` points (e.g. 1 = today vs yesterday).
export function periodReturn(curve: EquityPoint[], days: number) {
  const last = curve[curve.length - 1].equity;
  const prev = curve[Math.max(0, curve.length - 1 - days)].equity;
  return last / prev - 1;
}

// Monthly returns: [{ month: "2026-03", ret: 0.021 }, ...]
export function monthlyReturns(curve: EquityPoint[]) {
  const lastByMonth = new Map<string, number>();
  for (const p of curve) lastByMonth.set(p.date.slice(0, 7), p.equity);
  const months = [...lastByMonth.keys()];
  let prev = curve[0].equity;
  return months.map((month) => {
    const end = lastByMonth.get(month)!;
    const ret = end / prev - 1;
    prev = end;
    return { month, ret };
  });
}

// Return-based metrics computed straight from the curve, so the numbers on the
// page always agree with the chart. Assumes daily points, 252 trading days/year.
export function curveMetrics(curve: EquityPoint[]) {
  const rets = curve.slice(1).map((p, i) => p.equity / curve[i].equity - 1);
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const std = Math.sqrt(rets.reduce((a, r) => a + (r - mean) ** 2, 0) / rets.length);
  const downside = Math.sqrt(rets.reduce((a, r) => a + Math.min(r, 0) ** 2, 0) / rets.length);
  const totalReturn = curve[curve.length - 1].equity / curve[0].equity - 1;
  const years = rets.length / 252;
  return {
    totalReturn,
    cagr: (1 + totalReturn) ** (1 / years) - 1,
    sharpe: (mean / std) * Math.sqrt(252),
    sortino: (mean / downside) * Math.sqrt(252),
    maxDrawdown: maxDrawdown(curve),
  };
}
