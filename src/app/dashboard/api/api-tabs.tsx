"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard/api", label: "Clés et usage" },
  { href: "/dashboard/api/docs", label: "Documentation" },
];

export function ApiTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Espace développeur" className="flex gap-1 rounded-xl bg-brume/60 p-1">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`flex-1 rounded-lg px-4 py-2 text-center text-sm font-medium transition-colors ${
              active ? "bg-white text-nuit shadow-sm" : "text-nuit/60 hover:text-nuit"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
