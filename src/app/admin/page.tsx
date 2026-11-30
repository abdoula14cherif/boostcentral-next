import Link from "next/link";
import { formatInteger } from "@/lib/format";
import { getOverview } from "@/services/admin";
import { getCommerceOverview } from "@/services/admin-commerce";

export const metadata = { title: "Administration" };

export default async function AdminHomePage() {
  const [overview, commerce] = await Promise.all([getOverview(), getCommerceOverview()]);

  const cards = [
    { href: "/admin/recharges", label: "Recharges à valider", value: overview.pendingRecharges, tone: "text-braise" },
    { href: "/admin/commandes", label: "Commandes à traiter", value: overview.openOrders, tone: "text-cobalt" },
    { href: "/admin/ventes", label: "Ventes à valider", value: commerce.pendingSales, tone: "text-braise" },
    { href: "/admin/retraits", label: "Retraits à payer", value: commerce.pendingWithdrawals, tone: "text-braise" },
    { href: "/admin/support", label: "Tickets ouverts", value: overview.openTickets, tone: "text-cobalt" },
    { href: "/admin/utilisateurs", label: "Utilisateurs", value: overview.users, tone: "text-nuit" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Vue d’ensemble</h1>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {cards.map((card) => (
          <li key={card.href}>
            <Link
              href={card.href}
              className="block rounded-2xl border border-brume bg-white p-5 transition-colors hover:bg-fond"
            >
              <p className="text-sm text-nuit/60">{card.label}</p>
              <p className={`mt-2 font-display text-4xl font-bold tabular-nums ${card.tone}`}>
                {formatInteger(card.value)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
