import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatFcfa } from "@/lib/format";
import { getPublicCatalog, summarizeNetworks } from "@/services/catalog";

export const metadata = { title: "Services et tarifs" };

export default async function NetworksPage() {
  const networks = summarizeNetworks(await getPublicCatalog());

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Services et tarifs</h1>
        <p className="mt-1 text-sm text-nuit/60">Choisis un réseau pour voir tous ses services.</p>
      </div>

      {networks.length > 0 ? (
        <ul className="divide-y divide-brume overflow-hidden rounded-2xl border border-brume bg-white">
          {networks.map((item) => (
            <li key={item.network}>
              <Link
                href={`/dashboard/reseaux/${encodeURIComponent(item.network)}`}
                className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-fond"
              >
                <NetworkBadge network={item.network} className="size-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{networkLabel(item.network)}</p>
                  <p className="text-sm text-nuit/60">
                    {item.services} service{item.services > 1 ? "s" : ""} · dès{" "}
                    {formatFcfa(item.minPricePer1000)} les 1 000
                  </p>
                </div>
                <ChevronRight className="size-5 shrink-0 text-nuit/40" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-brume bg-white p-6 text-sm text-nuit/60">
          Le catalogue n’est pas disponible pour le moment.
        </p>
      )}
    </div>
  );
}
