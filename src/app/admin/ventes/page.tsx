import Link from "next/link";
import { formatDateTime, formatFcfa } from "@/lib/format";
import { listSales } from "@/services/admin-commerce";
import { processSaleAction } from "../commerce-actions";

export const metadata = { title: "Ventes" };

const TABS = [
  { key: "en_attente", label: "À valider" },
  { key: "valide", label: "Validées" },
  { key: "annule", label: "Annulées" },
];

export default async function AdminSalesPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const { statut } = await searchParams;
  const current = TABS.find((tab) => tab.key === statut) ?? TABS[0];
  const sales = await listSales(current.key);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Ventes de produits</h1>
        <p className="mt-1 text-sm text-nuit/60">
          Ne valide une vente qu’après avoir vu le paiement chez SoleasPay (référence ci-dessous). La validation crédite
          le gain du vendeur et donne accès au produit à l’acheteur.
        </p>
      </div>

      <nav aria-label="Filtrer" className="flex gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/ventes?statut=${tab.key}`}
            aria-current={tab.key === current.key ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              tab.key === current.key
                ? "border-nuit bg-nuit text-white"
                : "border-brume bg-white text-nuit/70 hover:border-nuit/40"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <section className="overflow-hidden rounded-2xl border border-brume bg-white">
        {sales.length > 0 ? (
          <ul className="divide-y divide-brume">
            {sales.map((sale) => (
              <li key={sale.id} className="flex flex-col gap-3 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{sale.product}</p>
                    <p className="truncate text-sm text-nuit/70">Acheteur : {sale.buyer}</p>
                    <p className="truncate text-xs text-nuit/60">
                      Vendeur : {sale.seller} · {formatDateTime(sale.createdAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg font-bold tabular-nums">{formatFcfa(sale.amount)}</p>
                    <p className="text-xs font-medium tabular-nums text-valide">Gain {formatFcfa(sale.gain)}</p>
                  </div>
                </div>
                <p className="break-all font-mono text-[11px] text-nuit/50">Réf. {sale.reference}</p>

                {current.key === "en_attente" && (
                  <form action={processSaleAction} className="flex gap-2 border-t border-brume pt-3">
                    <input type="hidden" name="reference" value={sale.reference} />
                    <button
                      type="submit"
                      name="decision"
                      value="valider"
                      className="flex-1 rounded-lg bg-valide px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      Valider
                    </button>
                    <button
                      type="submit"
                      name="decision"
                      value="annuler"
                      className="flex-1 rounded-lg border border-brume px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
                    >
                      Annuler
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-nuit/60">Aucune vente dans cette catégorie.</p>
        )}
      </section>
    </div>
  );
}
