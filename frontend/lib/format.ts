// Small display helpers so every page formats numbers the same way.

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const usdCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatUsd(value: number, opts: { signed?: boolean } = {}) {
  const s = usd.format(Math.abs(value));
  if (!opts.signed) return value < 0 ? `-${s}` : s;
  return value > 0 ? `+${s}` : value < 0 ? `-${s}` : s;
}

export function formatUsdCompact(value: number) {
  return usdCompact.format(value);
}

// 0.1234 -> "+12.34%"
export function formatPct(value: number, opts: { signed?: boolean; digits?: number } = {}) {
  const { signed = true, digits = 2 } = opts;
  const s = `${(Math.abs(value) * 100).toFixed(digits)}%`;
  if (!signed) return value < 0 ? `-${s}` : s;
  return value > 0 ? `+${s}` : value < 0 ? `-${s}` : s;
}

export function formatNumber(value: number, digits = 2) {
  return value.toFixed(digits);
}

// "2026-03-14" -> "Mar 14, 2026"
export function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Tailwind text color for a gain / loss / flat value.
export function pnlColor(value: number) {
  if (value > 0) return "text-gain";
  if (value < 0) return "text-loss";
  return "text-muted";
}
