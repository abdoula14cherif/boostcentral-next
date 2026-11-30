import { formatDay, formatFcfa } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { RechargeForm } from "./recharge-form";

const STATUSES: Record<string, { label: string; pill: string }> = {
  valide: { label: "Validée", pill: "bg-valide/10 text-valide" },
  en_attente: { label: "En attente", pill: "bg-brume text-nuit/70" },
  refuse: { label: "Refusée", pill: "bg-red-50 text-red-700" },
};

const METHODS: Record<string, string> = {
  soleaspay: "SoleasPay",
  mtn: "MTN",
  orange: "Orange",
  crypto_btc: "Bitcoin",
  crypto_bnb: "BNB",
  crypto_sol: "Solana",
  soinapay: "LeekPay",
  leekpay: "LeekPay",
};

export const metadata = { title: "Recharger mon solde" };

export default async function RechargePage() {
  const supabase = await createClient();
  const { data: history } = await supabase
    .from("recharges")
    .select("id, montant_fcfa, statut, methode, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Recharger mon solde</h1>

      <section className="rounded-2xl border border-brume bg-white p-5 sm:p-6">
        <RechargeForm />
      </section>

      <section
        id="historique"
        aria-labelledby="history-title"
        className="scroll-mt-20 overflow-hidden rounded-2xl border border-brume bg-white"
      >
        <h2 id="history-title" className="border-b border-brume px-5 py-4 font-semibold">
          Historique
        </h2>
        {history?.length ? (
          <ul className="divide-y divide-brume">
            {history.map((item) => {
              const status = STATUSES[item.statut] ?? { label: item.statut, pill: "bg-brume text-nuit/70" };
              return (
                <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <p className="font-medium tabular-nums">{formatFcfa(item.montant_fcfa)}</p>
                    <p className="text-xs text-nuit/60">
                      {METHODS[item.methode] ?? item.methode} · {formatDay(item.created_at)}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.pill}`}>
                    {status.label}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-6 text-sm text-nuit/60">Aucune recharge pour le moment.</p>
        )}
      </section>
    </div>
  );
}
