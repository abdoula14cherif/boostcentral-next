import { ChevronDown } from "lucide-react";
import { redirect } from "next/navigation";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatFcfa } from "@/lib/format";
import { getPublicCatalog, type CatalogService } from "@/services/catalog";
import { getCurrentProfile } from "@/services/profile";
import { getResellerProfile, listResellerPrices } from "@/services/reseller";
import { removePriceAction } from "../actions";
import { BackLink } from "../back-link";
import { PriceForm } from "./price-form";

export const metadata = { title: "Mes prix" };

export default async function ResellerPricesPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const reseller = await getResellerProfile(profile.id);
  if (!reseller?.isReseller || reseller.model !== "marge") redirect("/dashboard/revendeur");

  const [catalog, prices] = await Promise.all([getPublicCatalog(), listResellerPrices(profile.id)]);

  const byNetwork = new Map<string, CatalogService[]>();
  for (const service of catalog) {
    const list = byNetwork.get(service.reseau) ?? [];
    list.push(service);
    byNetwork.set(service.reseau, list);
  }

  return (
    <div className="flex flex-col gap-6">
      <BackLink />
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Mes prix</h1>
        <p className="mt-1 text-sm leading-relaxed text-nuit/60">
          Fixe ton prix pour 1 000 unités. Il doit être au moins égal au prix de base. Seuls les services dont tu as
          fixé le prix apparaissent dans ta boutique.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {[...byNetwork].map(([network, services], index) => {
          const configured = services.filter((service) => prices.has(service.id)).length;
          return (
            <details
              key={network}
              open={index === 0}
              className="group overflow-hidden rounded-2xl border border-brume bg-white"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                <NetworkBadge network={network} className="size-9 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{networkLabel(network)}</p>
                  <p className="text-xs text-nuit/60">
                    {configured} / {services.length} dans ta boutique
                  </p>
                </div>
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>

              <ul className="divide-y divide-brume border-t border-brume">
                {services.map((service) => {
                  const unit = prices.get(service.id);
                  const basePer1000 = service.prix_fcfa * 1000;
                  return (
                    <li key={service.id} className="flex flex-col gap-3 px-5 py-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 text-sm font-medium">{service.categorie}</p>
                        <p className="shrink-0 text-xs text-nuit/60">Base : {formatFcfa(Math.round(basePer1000))}</p>
                      </div>
                      <PriceForm
                        serviceId={service.id}
                        minPer1000={Math.ceil(basePer1000)}
                        currentPer1000={unit === undefined ? null : Math.round(unit * 1000)}
                      />
                      {unit !== undefined && (
                        <form action={removePriceAction}>
                          <input type="hidden" name="serviceId" value={service.id} />
                          <button type="submit" className="text-sm font-medium text-red-700">
                            Retirer de ma boutique
                          </button>
                        </form>
                      )}
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}
