"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Vue d’ensemble", exact: true },
  { href: "/admin/recharges", label: "Recharges" },
  { href: "/admin/commandes", label: "Commandes" },
  { href: "/admin/ventes", label: "Ventes" },
  { href: "/admin/retraits", label: "Retraits" },
  { href: "/admin/produits", label: "Produits" },
  { href: "/admin/utilisateurs", label: "Utilisateurs" },
  { href: "/admin/support", label: "Support" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/promos", label: "Promos" },
  { href: "/admin/preuves", label: "Preuves" },
  { href: "/admin/exports", label: "Exports" },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/notifications", label: "Notifications" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Administration" className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ul className="flex w-max gap-2">
        {TABS.map((tab) => {
          const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  active ? "border-nuit bg-nuit text-white" : "border-brume bg-white text-nuit/70 hover:border-nuit/40"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
