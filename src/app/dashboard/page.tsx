import { Shield } from "lucide-react";
import Link from "next/link";
import { z } from "zod";
import { Avatar } from "@/components/avatar";
import { CopyButton } from "@/components/copy-button";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatDay, formatFcfa, formatInteger } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { getPublicCatalog, summarizeNetworks } from "@/services/catalog";
import { getCurrentProfile } from "@/services/profile";

const orderSchema = z.object({
  id: z.coerce.string(),
  service: z.string().nullable(),
  reseau: z.string().nullable(),
  quantite: z.coerce.number(),
  prix_total: z.coerce.number(),
  statut: z.string(),
  progression: z.coerce.number().nullable(),
  created_at: z.string(),
});

const ORDER_STATUSES: Record<string, { label: string; pill: string }> = {
  en_attente: { label: "En attente", pill: "bg-brume text-nuit/70" },
  en_cours: { label: "En cours", pill: "bg-cobalt/10 text-cobalt" },
  envoye: { label: "Envoyée", pill: "bg-cobalt/10 text-cobalt" },
  termine: { label: "Terminée", pill: "bg-valide/10 text-valide" },
  refuse: { label: "Refusée", pill: "bg-red-50 text-red-700" },
  echec: { label: "Échec", pill: "bg-red-50 text-red-700" },
};

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function TierBadge({ tier }: { tier: string | null }) {
  const name = tier ?? "bronze";
  const tone = name === "bronze" ? "bg-amber-100 text-amber-800" : "bg-cobalt/10 text-cobalt";

  return (
    <span
      className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}
    >
      <Shield className="size-3.5" aria-hidden="true" />
      {capitalize(name)}
    </span>
  );
}

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const [ordersResult, services] = await Promise.all([
    supabase
      .from("commandes")
      .select("id, service, reseau, quantite, prix_total, statut, progression, created_at")
      .order("created_at", { ascending: false })
      .limit(4),
    getPublicCatalog(),
  ]);

  const parsedOrders = z.array(orderSchema).safeParse(ordersResult.data ?? []);
  const orders = parsedOrders.success ? parsedOrders.data : [];
  const networks = summarizeNetworks(services);
  const displayName = profile.full_name ?? profile.email ?? "";
  const firstName = profile.full_name?.split(" ")[0] ?? displayName;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">Tableau de bord</h1>

      <section className="flex items-center gap-4 rounded-2xl border border-brume bg-white p-5">
        <Avatar name={displayName} className="size-14 text-xl" />
        <div className="min-w-0">
          <p className="text-sm text-nuit/60">Bonjour,</p>
          <p className="truncate font-display text-xl font-bold">{firstName}</p>
          <TierBadge tier={profile.vip_tier_vu} />
        </div>
      </section>

      <section
        aria-label="Solde"
        className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg_in_oklch,#0066ff_0%,#0066ff_38%,#ff6600_125%)] p-6 text-white sm:p-8"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="pointer-events-none absolute -bottom-6 -right-2 size-44 text-white/10"
        >
          <rect x="10" y="70" width="24" height="50" rx="4" fill="currentColor" />
          <rect x="48" y="45" width="24" height="75" rx="4" fill="currentColor" />
          <rect x="86" y="15" width="24" height="105" rx="4" fill="currentColor" />
        </svg>
        <p className="text-sm font-medium text-white/85">Solde disponible</p>
        <p className="mt-2 font-display text-5xl font-bold leading-none tracking-tight tabular-nums sm:text-6xl">
          {formatInteger(profile.balance)}
          <span className="ml-2 text-2xl font-semibold text-white/80">FCFA</span>
        </p>
        <div className="relative mt-8 flex flex-wrap gap-3">
          <Link
            href="/dashboard/recharge"
            className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-cobalt transition-colors hover:bg-white/90"
          >
            Recharger
          </Link>
          <Link
            href="/dashboard/recharge#historique"
            className="rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Historique
          </Link>
        </div>
      </section>

      {networks.length > 0 && (
        <section aria-labelledby="networks-title" className="rounded-2xl border border-brume bg-white p-5">
          <h2 id="networks-title" className="font-semibold">
            Réseaux supportés
          </h2>
          <ul className="mt-4 grid grid-cols-4 gap-x-3 gap-y-5">
            {networks.map((item) => (
              <li key={item.network}>
                <Link
                  href={`/dashboard/reseaux/${encodeURIComponent(item.network)}`}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <NetworkBadge network={item.network} className="size-14" />
                  <span className="w-full truncate text-xs font-medium text-nuit/80">
                    {networkLabel(item.network)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section
        aria-labelledby="orders-title"
        className="overflow-hidden rounded-2xl border border-brume bg-white"
      >
        <div className="flex items-center justify-between border-b border-brume px-5 py-4">
          <h2 id="orders-title" className="font-semibold">
            Commandes récentes
          </h2>
          {orders.length > 0 && (
            <Link href="/dashboard/commandes" className="text-sm font-medium text-cobalt">
              Tout voir
            </Link>
          )}
        </div>
        {orders.length > 0 ? (
          <ul className="divide-y divide-brume">
            {orders.map((order) => {
              const status = ORDER_STATUSES[order.statut] ?? {
                label: order.statut,
                pill: "bg-brume text-nuit/70",
              };
              const showProgress =
                order.statut === "en_cours" &&
                order.progression !== null &&
                order.progression >= 0 &&
                order.progression <= 100;
              return (
                <li key={order.id} className="flex items-center gap-3 px-5 py-4">
                  <NetworkBadge network={order.reseau ?? ""} className="size-10 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{order.service ?? "Commande"}</p>
                    <p className="text-xs text-nuit/60">
                      {formatInteger(order.quantite)} · {formatDay(order.created_at)}
                    </p>
                    {showProgress && (
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brume">
                        <div
                          className="h-full rounded-full bg-cobalt"
                          style={{ width: `${order.progression}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <p className="text-sm font-semibold tabular-nums">{formatFcfa(order.prix_total)}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.pill}`}>
                      {status.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="px-5 py-8 text-center">
            <p className="text-sm text-nuit/60">Aucune commande pour le moment.</p>
            <Link
              href="/dashboard/reseaux"
              className="mt-3 inline-block rounded-lg bg-cobalt px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0052cc]"
            >
              Passer ma première commande
            </Link>
          </div>
        )}
      </section>

      {profile.referral_code && (
        <section aria-labelledby="referral-title" className="rounded-2xl bg-cobalt p-6 text-white">
          <h2 id="referral-title" className="font-display text-xl font-bold">
            Invite tes amis
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/85">
            Partage ton code de parrainage : tu gagnes des points sur chaque recharge de tes filleuls.
          </p>
          <p className="mt-5 rounded-xl bg-white/15 px-4 py-3 text-center font-mono text-lg font-semibold tracking-wider">
            {profile.referral_code}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-sm text-white/85">
              {formatInteger(profile.referral_count)} filleul{profile.referral_count > 1 ? "s" : ""}
            </p>
            <CopyButton value={profile.referral_code} label="Copier le code" />
          </div>
        </section>
      )}
    </div>
  );
}
