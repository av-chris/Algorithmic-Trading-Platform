"use client";
// Client Component: it needs usePathname() to highlight the current page,
// and hooks only run in the browser-side part of the app.

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Dashboard", icon: "M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z" },
  { href: "/strategies", label: "Strategies", icon: "M3 17l6-6 4 4 8-8M15 7h6v6" },
  { href: "/trades", label: "Trades", icon: "M7 4v16m0 0-4-4m4 4 4-4M17 20V4m0 0-4 4m4-4 4 4" },
];

export function Sidebar() {
  const pathname = usePathname();
  return <SidebarView pathname={pathname} />;
}

// Rendered while the pathname isn't known yet (see the <Suspense> in layout.tsx).
export function SidebarView({ pathname }: { pathname?: string }) {
  const isActive = (href: string) =>
    pathname !== undefined &&
    (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-line bg-surface">
      <div className="flex h-14 items-center gap-2 border-b border-line px-5">
        <span className="grid h-6 w-6 place-items-center rounded bg-accent text-xs font-bold text-canvas">
          A
        </span>
        <span className="text-sm font-semibold tracking-tight">AlgoTrader</span>
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
              isActive(item.href)
                ? "bg-surface-2 text-fg"
                : "text-muted hover:bg-surface-2 hover:text-fg"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-4 w-4 ${isActive(item.href) ? "text-accent" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={item.icon} />
            </svg>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto border-t border-line p-4 text-xs text-muted">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-warn" />
          Paper trading · mock data
        </div>
      </div>
    </aside>
  );
}
