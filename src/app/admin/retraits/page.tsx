import Link from "next/link";
import { WITHDRAWAL_METHODS } from "@/lib/affiliate";
import { formatDateTime, formatFcfa } from "@/lib/format";
import { listWithdrawals } from "@/services/admin-commerce";
import { processWithdrawalAction } from "../commerce-actions";

export const metadata = { title: "Retraits" };

const TABS = [
  { key: "en_attente", label: "À payer" },
  { key: "valide", label: "Payés" },
  { key: "refuse", label: "Refusés" },
];

export default async function AdminWithdrawalsPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const { statut } = await searchParams;
  const current = TABS.find((tab) => tab.key === statut) ?? TABS[0];
  const withdrawals = await listWithdrawals(current.key);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Retraits</h1>
        <p className="mt-1 text-sm text-nuit/60">
          Envoie l’argent au numéro indiqué, puis marque le retrait comme payé. Un refus rembourse automatiquement le
          bon portefeuille du client.
        </p>
      </div>

      <nav aria-label="Filtrer" className="flex gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/retraits?statut=${tab.key}`}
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
        {withdrawals.length > 0 ? (
          <ul className="divide-y divide-brume">
            {withdrawals.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-xl font-bold tabular-nums">{formatFcfa(item.amount)}</p>
                    <p className="truncate text-sm text-nuit/70">{item.email}</p>
                    <p className="text-xs text-nuit/60">
                      {item.source === "earnings" ? "Gains de vente" : "Solde principal"} ·{" "}
                      {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold">{WITHDRAWAL_METHODS[item.method] ?? item.method}</p>
                    <p className="font-mono text-sm tabular-nums">{item.number}</p>
                  </div>
                </div>

                {current.key === "en_attente" && (
                  <form action={processWithdrawalAction} className="flex gap-2 border-t border-brume pt-3">
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      name="decision"
                      value="valider"
                      className="flex-1 rounded-lg bg-valide px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      Marquer payé
                    </button>
                    <button
                      type="submit"
                      name="decision"
                      value="refuser"
                      className="flex-1 rounded-lg border border-brume px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
                    >
                      Refuser
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-nuit/60">Aucun retrait dans cette catégorie.</p>
        )}
      </section>
    </div>
  );
}
