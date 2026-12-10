"use client";
// A hand-rolled SVG line chart. No chart library: it's ~150 lines, and seeing how
// a chart is built (scales, paths, hover) is part of the learning.
//
// Client Component because it measures its own width and tracks the mouse.

import { useEffect, useMemo, useRef, useState } from "react";

export type Series = {
  name: string;
  color: string; // a CSS color, e.g. "var(--color-accent)"
  data: { date: string; value: number }[];
  dashed?: boolean;
  area?: boolean; // fill between the line and the zero/baseline
};

// Functions can't be passed from Server to Client Components, so the format is a key.
type Format = "usd" | "pct";

const PAD = { top: 12, right: 16, bottom: 28, left: 64 };

export function LineChart({
  series,
  height = 280,
  format = "usd",
}: {
  series: Series[];
  height?: number;
  format?: Format;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useWidth(ref);
  const [hover, setHover] = useState<number | null>(null);

  const n = series[0]?.data.length ?? 0;
  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const innerH = height - PAD.top - PAD.bottom;

  // Scales: map data space (index, value) to pixel space (x, y).
  const { yMin, yMax, ticks } = useMemo(() => {
    const all = series.flatMap((s) => s.data.map((d) => d.value));
    const hasArea = series.some((s) => s.area);
    let lo = Math.min(...all, ...(hasArea ? [0] : []));
    let hi = Math.max(...all, ...(hasArea ? [0] : []));
    const pad = (hi - lo) * 0.08 || 1;
    if (!hasArea || lo < 0) lo -= pad;
    if (!hasArea || hi > 0) hi += pad;
    return { yMin: lo, yMax: hi, ticks: niceTicks(lo, hi, 4) };
  }, [series]);

  const x = (i: number) => PAD.left + (n <= 1 ? 0 : (i / (n - 1)) * innerW);
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * innerH;

  const fmt = (v: number) => formatValue(v, format);
  const xLabels = monthStarts(series[0]?.data ?? []);

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const i = Math.round((px / rect.width) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  }

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} className="block">
          {/* Horizontal grid + y-axis labels */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--color-line)" />
              <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="num fill-muted text-[11px]">
                {fmt(t)}
              </text>
            </g>
          ))}

          {/* X-axis month labels */}
          {xLabels.map(({ i, label }) => (
            <text key={i} x={x(i)} y={height - 8} textAnchor="middle" className="fill-muted text-[11px]">
              {label}
            </text>
          ))}

          {/* Series */}
          {series.map((s) => {
            const pts = s.data.map((d, i) => `${x(i)},${y(d.value)}`);
            const line = `M${pts.join("L")}`;
            const base = y(Math.max(yMin, Math.min(0, yMax)));
            return (
              <g key={s.name}>
                {s.area && (
                  <path
                    d={`${line}L${x(n - 1)},${base}L${x(0)},${base}Z`}
                    fill={s.color}
                    opacity={0.15}
                  />
                )}
                <path
                  d={line}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.dashed ? 1.5 : 2}
                  strokeDasharray={s.dashed ? "4 4" : undefined}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* Hover crosshair + markers */}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke="var(--color-muted)" strokeDasharray="2 3" />
              {series.map((s) => (
                <circle
                  key={s.name}
                  cx={x(hover)}
                  cy={y(s.data[hover].value)}
                  r={4}
                  fill={s.color}
                  stroke="var(--color-surface)"
                  strokeWidth={2}
                />
              ))}
            </g>
          )}

          {/* Invisible rect that catches the mouse across the whole plot area */}
          <rect
            x={PAD.left}
            y={PAD.top}
            width={innerW}
            height={innerH}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
      )}

      {/* Tooltip (HTML, positioned over the SVG) */}
      {hover !== null && width > 0 && (
        <div
          className="pointer-events-none absolute top-2 rounded-md border border-line bg-surface-2 px-3 py-2 text-xs shadow-lg"
          style={{
            left: x(hover) > width / 2 ? x(hover) - 12 : x(hover) + 12,
            transform: x(hover) > width / 2 ? "translateX(-100%)" : undefined,
          }}
        >
          <div className="mb-1 text-muted">{series[0].data[hover].date}</div>
          {series.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.name}
              </span>
              <span className="num text-fg">{fmt(s.data[hover].value)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Legend({ series }: { series: Pick<Series, "name" | "color" | "dashed">[] }) {
  return (
    <div className="flex items-center gap-4 text-xs text-muted">
      {series.map((s) => (
        <span key={s.name} className="flex items-center gap-1.5">
          <svg width="16" height="6">
            <line x1="0" x2="16" y1="3" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.dashed ? "4 3" : undefined} />
          </svg>
          {s.name}
        </span>
      ))}
    </div>
  );
}

// ---- helpers --------------------------------------------------------------

// Tracks an element's width so the SVG can be drawn at real pixel size.
function useWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([entry]) => setW(entry.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

// Round tick values like 98,000 / 100,000 / 102,000 instead of 98,137 / ...
function niceTicks(lo: number, hi: number, count: number) {
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const ticks: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(Number(t.toFixed(10)));
  return ticks;
}

function monthStarts(data: { date: string }[]) {
  const out: { i: number; label: string }[] = [];
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  data.forEach((d, i) => {
    if (i > 0 && d.date.slice(5, 7) !== data[i - 1].date.slice(5, 7)) {
      const m = Number(d.date.slice(5, 7)) - 1;
      // Only every other month, so labels don't crowd.
      if (m % 2 === 0) out.push({ i, label: m === 0 ? d.date.slice(0, 4) : names[m] });
    }
  });
  return out;
}

function formatValue(v: number, format: Format) {
  if (format === "pct") return `${(v * 100).toFixed(1)}%`;
  if (Math.abs(v) >= 1000) return `$${(v / 1000).toFixed(1)}k`;
  return `$${v.toFixed(0)}`;
}
