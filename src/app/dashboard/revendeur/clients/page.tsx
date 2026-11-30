import { redirect } from "next/navigation";
import { formatDay, formatFcfa, formatInteger } from "@/lib/format";
import { getCurrentProfile } from "@/services/profile";
import { getResellerProfile, listResellerClients } from "@/services/reseller";
import { BackLink } from "../back-link";

export const metadata = { title: "Mes clients" };

export default async function ResellerClientsPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const reseller = await getResellerProfile(profile.id);
  if (!reseller?.isReseller) redirect("/dashboard/revendeur");

  const clients = await listResellerClients(profile.id);

  return (
    <div className="flex flex-col gap-6">
      <BackLink />
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Mes clients</h1>
        <p className="mt-1 text-sm text-nuit/60">
          {formatInteger(clients.length)} client{clients.length > 1 ? "s" : ""} inscrit
          {clients.length > 1 ? "s" : ""} via ta boutique.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-brume bg-white">
        {clients.length > 0 ? (
          <ul className="divide-y divide-brume">
            {clients.map((client) => (
              <li key={client.id} className="flex items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{client.email}</p>
                  <p className="text-xs text-nuit/60">Inscrit le {client.since ? formatDay(client.since) : "—"}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold tabular-nums">{formatFcfa(client.spent)}</p>
                  <p className="text-xs text-nuit/60">
                    {formatInteger(client.orders)} commande{client.orders > 1 ? "s" : ""}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-nuit/60">
            Aucun client pour le moment. Partage le lien de ta boutique pour en recevoir.
          </p>
        )}
      </section>
    </div>
  );
}
