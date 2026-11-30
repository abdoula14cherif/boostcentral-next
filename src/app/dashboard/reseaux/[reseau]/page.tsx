import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatFcfa } from "@/lib/format";
import { getNetworkServices, NETWORK_PATTERN } from "@/services/network-catalog";
import { getCurrentProfile } from "@/services/profile";
import { getCurrentVip } from "@/services/vip";
import { ServiceCard } from "./service-card";

type Props = { params: Promise<{ reseau: string }> };

export async function generateMetadata({ params }: Props) {
  const { reseau } = await params;
  return { title: networkLabel(reseau) };
}

export default async function NetworkPage({ params }: Props) {
  const { reseau } = await params;
  if (!NETWORK_PATTERN.test(reseau)) notFound();

  const [services, vip, profile] = await Promise.all([
    getNetworkServices(reseau),
    getCurrentVip(),
    getCurrentProfile(),
  ]);
  if (services.length === 0 || !profile) notFound();

  const cheapest = Math.round(Math.min(...services.map((item) => item.price)) * 1000);
  const discount = Math.round(vip.current.discount * 100) + 1;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard/reseaux"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-nuit/60 transition-colors hover:text-nuit"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Tous les réseaux
      </Link>

      <header className="flex items-center gap-4">
        <NetworkBadge network={reseau} className="size-14 shrink-0" />
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{networkLabel(reseau)}</h1>
          <p className="text-sm text-nuit/60">
            {services.length} service{services.length > 1 ? "s" : ""} · dès {formatFcfa(cheapest)} les 1 000
          </p>
        </div>
      </header>

      <p className="rounded-2xl bg-cobalt/10 px-4 py-3 text-sm leading-relaxed text-cobalt">
        Niveau {vip.current.name} : {discount} % de remise sur tes commandes, plus des remises de volume dès 1 000
        unités.
        {vip.next &&
          ` Recharge ${formatFcfa(vip.remaining)} de plus pour passer ${vip.next.name} (${Math.round(vip.next.discount * 100) + 1} %).`}
      </p>

      <ul className="flex flex-col gap-3">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} balance={profile.balance} />
        ))}
      </ul>
    </div>
  );
}
