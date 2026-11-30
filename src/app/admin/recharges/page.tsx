import Link from "next/link";
import { formatDateTime, formatFcfa } from "@/lib/format";
import { listRecharges } from "@/services/admin";
import { processRechargeAction } from "../actions";

export const metadata = { title: "Recharges" };

const TABS = [
  { key: "en_attente", label: "À valider" },
  { key: "valide", label: "Validées" },
  { key: "refuse", label: "Refusées" },
];

export default async function AdminRechargesPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const { statut } = await searchParams;
  const current = TABS.find((tab) => tab.key === statut) ?? TABS[0];
  const recharges = await listRecharges(current.key);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Recharges</h1>

      <nav aria-label="Filtrer" className="flex gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/recharges?statut=${tab.key}`}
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
        {recharges.length > 0 ? (
          <ul className="divide-y divide-brume">
            {recharges.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-xl font-bold tabular-nums">{formatFcfa(item.montant_fcfa)}</p>
                    <p className="truncate text-sm text-nuit/70">{item.user_email ?? "?"}</p>
                    <p className="text-xs text-nuit/60">
                      {item.methode ?? "—"} · {formatDateTime(item.created_at)}
                    </p>
                  </div>
                  {item.promo_code && (
                    <span className="shrink-0 rounded-full bg-braise/15 px-2.5 py-1 text-xs font-semibold text-braise-fonce">
                      Promo {item.promo_code}
                    </span>
                  )}
                </div>
                {item.hash_tx && (
                  <p className="break-all font-mono text-[11px] text-nuit/50">Réf. {item.hash_tx}</p>
                )}
                {item.note_admin && <p className="text-sm text-nuit/70">Note : {item.note_admin}</p>}

                {current.key === "en_attente" && (
                  <form action={processRechargeAction} className="flex flex-col gap-2 border-t border-brume pt-3">
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      name="note"
                      maxLength={300}
                      placeholder="Note (facultative)"
                      className="rounded-lg border border-brume bg-white px-3 py-2 text-sm focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
                    />
                    <div className="flex gap-2">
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
                        value="refuser"
                        className="flex-1 rounded-lg border border-brume px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
                      >
                        Refuser
                      </button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-nuit/60">Aucune recharge dans cette catégorie.</p>
        )}
      </section>
    </div>
  );
}
