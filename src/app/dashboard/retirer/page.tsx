import { formatDay, formatFcfa, formatInteger } from "@/lib/format";
import { WITHDRAWAL_METHODS } from "@/lib/affiliate";
import { getEarnings, listWithdrawals } from "@/services/affiliate";
import { getCurrentProfile } from "@/services/profile";
import { WithdrawForm } from "./withdraw-form";

export const metadata = { title: "Retirer mes gains" };

const STATUSES: Record<string, { label: string; pill: string }> = {
  en_attente: { label: "En attente", pill: "bg-brume text-nuit/70" },
  valide: { label: "Payé", pill: "bg-valide/10 text-valide" },
  refuse: { label: "Refusé (remboursé)", pill: "bg-red-50 text-red-700" },
};

export default async function WithdrawPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const [wallet, history] = await Promise.all([getEarnings(profile.id), listWithdrawals(profile.id)]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Retirer mes gains</h1>
        <p className="mt-1 text-sm text-nuit/60">Reçois tes gains par Mobile Money. Traitement sous 24 à 48 h.</p>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-brume bg-white p-4">
          <dt className="text-xs text-nuit/60">Gains de vente</dt>
          <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-valide">
            {formatInteger(wallet.earnings)}
          </dd>
        </div>
        {wallet.isReseller && (
          <div className="rounded-2xl border border-brume bg-white p-4">
            <dt className="text-xs text-nuit/60">Solde principal</dt>
            <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-cobalt">
              {formatInteger(wallet.balance)}
            </dd>
          </div>
        )}
      </dl>

      <section className="rounded-2xl border border-brume bg-white p-5">
        <WithdrawForm canUseBalance={wallet.isReseller} />
      </section>

      <section aria-labelledby="history-title" className="overflow-hidden rounded-2xl border border-brume bg-white">
        <h2 id="history-title" className="border-b border-brume px-5 py-4 font-semibold">
          Historique
        </h2>
        {history.length > 0 ? (
          <ul className="divide-y divide-brume">
            {history.map((item, index) => {
              const status = STATUSES[item.status] ?? { label: item.status, pill: "bg-brume text-nuit/70" };
              return (
                <li key={`${item.createdAt}-${index}`} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <p className="font-semibold tabular-nums">{formatFcfa(item.amount)}</p>
                    <p className="text-xs text-nuit/60">
                      {WITHDRAWAL_METHODS[item.method] ?? item.method} · {formatDay(item.createdAt)}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.pill}`}>{status.label}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-6 text-sm text-nuit/60">Aucune demande de retrait.</p>
        )}
      </section>
    </div>
  );
}
