"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavTabs({ tabs }: { tabs: { href: string; label: string; match: string }[] }) {
  const path = usePathname();
  return (
    <nav className="flex h-full min-w-0 overflow-x-auto" aria-label="Main">
      {tabs.map((t) => {
        const active = t.match === "/" ? path === "/" : t.match.split("|").some((m) => path === m || path.startsWith(`${m}/`));
        return (
          <Link
            key={t.href}
            href={t.href}
            prefetch={t.match === "/insurer" ? false : undefined}
            aria-current={active ? "page" : undefined}
            className={`flex h-full items-center border-b-[3px] px-3 text-[13px] whitespace-nowrap ${
              active ? "border-brand bg-brand-soft/60 font-semibold text-ink" : "border-transparent text-ink hover:border-line-strong hover:bg-canvas"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
