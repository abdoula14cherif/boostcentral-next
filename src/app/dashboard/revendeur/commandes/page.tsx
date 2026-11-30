import { redirect } from "next/navigation";
import { NetworkBadge } from "@/components/network-icon";
import { formatDay, formatFcfa, formatInteger } from "@/lib/format";
import { orderStatus } from "@/lib/order-status";
import { getCurrentProfile } from "@/services/profile";
import { getResellerProfile, listResellerOrders } from "@/services/reseller";
import { BackLink } from "../back-link";

export const metadata = { title: "Commandes de mes clients" };

export default async function ResellerOrdersPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const reseller = await getResellerProfile(profile.id);
  if (!reseller?.isReseller) redirect("/dashboard/revendeur");

  const orders = await listResellerOrders(profile.id);

  return (
    <div className="flex flex-col gap-6">
      <BackLink />
      <h1 className="font-display text-2xl font-bold tracking-tight">Commandes de mes clients</h1>

      <section className="overflow-hidden rounded-2xl border border-brume bg-white">
        {orders.length > 0 ? (
          <ul className="divide-y divide-brume">
            {orders.map((order) => {
              const status = orderStatus(order.status);
              return (
                <li key={order.id} className="flex items-center gap-3 px-5 py-4">
                  <NetworkBadge network={order.network ?? ""} className="size-10 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{order.service ?? "Commande"}</p>
                    <p className="truncate text-xs text-nuit/60">
                      {order.email} · {formatInteger(order.quantity)} · {formatDay(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <p className="text-sm font-semibold tabular-nums">{formatFcfa(order.total)}</p>
                    {order.gain > 0 && (
                      <p className="text-xs font-medium tabular-nums text-valide">+{formatFcfa(order.gain)}</p>
                    )}
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.pill}`}>
                      {status.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-nuit/60">Aucune commande de tes clients pour l’instant.</p>
        )}
      </section>
    </div>
  );
}
