"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavTabs({ tabs }: { tabs: { href: string; label: string; match: string }[] }) {
  const path = usePathname();
  return (
    <nav className="flex min-w-0 overflow-x-auto" aria-label="Main">
      {tabs.map((t) => {
        const active = t.match === "/" ? path === "/" : path === t.match || path.startsWith(`${t.match}/`);
        return (
          <Link
            key={t.href}
            href={t.href}
            prefetch={t.match === "/insurer" ? false : undefined}
            aria-current={active ? "page" : undefined}
            className={`flex h-10 items-center border-b-[3px] px-3 whitespace-nowrap ${
              active ? "border-brand font-semibold text-ink" : "border-transparent text-ink-soft hover:border-line-strong hover:text-ink"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
