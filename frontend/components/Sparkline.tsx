// Tiny trend line for cards. Pure SVG, no interaction, so it stays a Server Component.
import type { EquityPoint } from "@/lib/types";

export function Sparkline({ data, height = 48 }: { data: EquityPoint[]; height?: number }) {
  const values = data.map((d) => d.equity);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  // Draw in a 100 x 100 box and let the SVG stretch to fit its container.
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${100 - ((v - lo) / (hi - lo)) * 100}`);
  const up = values[values.length - 1] >= values[0];
  const color = up ? "var(--color-gain)" : "var(--color-loss)";
  return (
    <svg viewBox="0 -4 100 108" preserveAspectRatio="none" className="w-full" style={{ height }}>
      <path d={`M${pts.join("L")}`} fill="none" stroke={color} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
