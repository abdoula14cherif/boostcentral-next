import { formatDay, formatInteger } from "@/lib/format";
import { listPromos } from "@/services/admin-catalog";
import { togglePromoAction } from "../catalog-actions";
import { PromoForm } from "./promo-form";

export const metadata = { title: "Codes promo" };

export default async function AdminPromosPage() {
  const promos = await listPromos();
  const now = Date.now();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Codes promo</h1>

      <section className="rounded-2xl border border-brume bg-white p-5">
        <h2 className="mb-4 font-semibold">Créer un code</h2>
        <PromoForm />
      </section>

      <section className="overflow-hidden rounded-2xl border border-brume bg-white">
        <h2 className="border-b border-brume px-5 py-4 font-semibold">Codes existants</h2>
        {promos.length > 0 ? (
          <ul className="divide-y divide-brume">
            {promos.map((promo) => {
              const expired = promo.date_expiration !== null && Date.parse(promo.date_expiration) < now;
              const exhausted =
                promo.max_utilisations !== null && (promo.utilisations_count ?? 0) >= promo.max_utilisations;
              const active = Boolean(promo.actif);
              const state = !active
                ? { label: "Désactivé", pill: "bg-brume text-nuit/70" }
                : expired
                  ? { label: "Expiré", pill: "bg-red-50 text-red-700" }
                  : exhausted
                    ? { label: "Épuisé", pill: "bg-amber-100 text-amber-800" }
                    : { label: "Actif", pill: "bg-valide/10 text-valide" };

              return (
                <li key={promo.id} className="flex flex-col gap-3 px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-lg font-semibold">{promo.code}</p>
                      <p className="text-sm text-nuit/70">
                        +{Math.round(promo.bonus_pct * 100)} % ·{" "}
                        {formatInteger(promo.utilisations_count ?? 0)} /{" "}
                        {promo.max_utilisations === null ? "∞" : formatInteger(promo.max_utilisations)} utilisations
                      </p>
                      {promo.date_expiration && (
                        <p className="text-xs text-nuit/60">Expire le {formatDay(promo.date_expiration)}</p>
                      )}
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${state.pill}`}>
                      {state.label}
                    </span>
                  </div>
                  <form action={togglePromoAction}>
                    <input type="hidden" name="id" value={promo.id} />
                    <input type="hidden" name="active" value={active ? "false" : "true"} />
                    <button type="submit" className="text-sm font-medium text-nuit/70 underline">
                      {active ? "Désactiver" : "Réactiver"}
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-nuit/60">Aucun code promo.</p>
        )}
      </section>
    </div>
  );
}
