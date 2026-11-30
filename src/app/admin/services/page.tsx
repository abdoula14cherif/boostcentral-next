import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatFcfa, formatInteger } from "@/lib/format";
import { listAdminServices, listServiceNetworks } from "@/services/admin-catalog";
import { ServiceForm } from "./service-form";

export const metadata = { title: "Services" };

export default async function AdminServicesPage({ searchParams }: { searchParams: Promise<{ reseau?: string }> }) {
  const { reseau } = await searchParams;
  const networks = await listServiceNetworks();
  const current = networks.find((network) => network === reseau) ?? networks[0];
  const services = current ? await listAdminServices(current) : [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Services</h1>
        <p className="mt-1 text-sm leading-relaxed text-nuit/60">
          Les modifications de prix s’appliquent aux nouvelles commandes. Les commandes déjà passées ne changent pas.
        </p>
      </div>

      <nav aria-label="Réseaux" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="flex w-max gap-2">
          {networks.map((network) => (
            <li key={network}>
              <Link
                href={`/admin/services?reseau=${encodeURIComponent(network)}`}
                aria-current={network === current ? "page" : undefined}
                className={`block rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  network === current
                    ? "border-nuit bg-nuit text-white"
                    : "border-brume bg-white text-nuit/70 hover:border-nuit/40"
                }`}
              >
                {networkLabel(network)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {current && (
        <ul className="flex flex-col gap-3">
          {services.map((service) => (
            <li key={service.id} className="rounded-2xl border border-brume bg-white p-5">
              <div className="flex items-start gap-3">
                <NetworkBadge network={current} className="size-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{service.name}</p>
                  <p className="text-sm tabular-nums text-nuit/70">
                    {formatFcfa(Math.round(service.pricePer1000))} les 1 000 · {formatInteger(service.min)} à{" "}
                    {formatInteger(service.max)}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    service.active ? "bg-valide/10 text-valide" : "bg-brume text-nuit/70"
                  }`}
                >
                  {service.active ? "Actif" : "Inactif"}
                </span>
              </div>

              <details className="group mt-3 border-t border-brume pt-2">
                <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                  Modifier
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ServiceForm service={service} />
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
