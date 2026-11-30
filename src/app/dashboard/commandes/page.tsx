import { Plus } from "lucide-react";
import Link from "next/link";
import { z } from "zod";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatDay, formatFcfa, formatInteger } from "@/lib/format";
import { orderStatus } from "@/lib/order-status";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Mes commandes" };

const FILTERS = [
  { key: "toutes", label: "Toutes", statuses: null },
  { key: "en-cours", label: "En cours", statuses: ["en_attente", "en_cours", "envoye"] },
  { key: "terminees", label: "Terminées", statuses: ["termine"] },
  { key: "echecs", label: "Échecs", statuses: ["refuse", "echec"] },
] as const;

const rowSchema = z.object({
  id: z.coerce.string(),
  service: z.string().nullable(),
  reseau: z.string().nullable(),
  quantite: z.coerce.number(),
  prix_total: z.coerce.number(),
  statut: z.string(),
  progression: z.coerce.number().nullable(),
  lien: z.string().nullable(),
  commentaires: z.string().nullable(),
  note_client: z.string().nullable(),
  created_at: z.string(),
});

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  const { statut } = await searchParams;
  const filter = FILTERS.find((item) => item.key === statut) ?? FILTERS[0];

  const supabase = await createClient();
  let query = supabase
    .from("commandes")
    .select("id, service, reseau, quantite, prix_total, statut, progression, lien, commentaires, note_client, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (filter.statuses) query = query.in("statut", [...filter.statuses]);

  const { data } = await query;
  const parsed = z.array(rowSchema).safeParse(data ?? []);
  const orders = parsed.success ? parsed.data : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight">Mes commandes</h1>
        <Link
          href="/dashboard/reseaux"
          className="inline-flex items-center gap-2 rounded-lg bg-cobalt px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0052cc]"
        >
          <Plus className="size-4" aria-hidden="true" />
          Nouvelle
        </Link>
      </div>

      <nav aria-label="Filtrer les commandes" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="flex w-max gap-2">
          {FILTERS.map((item) => {
            const active = item.key === filter.key;
            return (
              <li key={item.key}>
                <Link
                  href={item.key === "toutes" ? "/dashboard/commandes" : `/dashboard/commandes?statut=${item.key}`}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "border-nuit bg-nuit text-white"
                      : "border-brume bg-white text-nuit/70 hover:border-nuit/40"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section aria-label="Liste des commandes" className="overflow-hidden rounded-2xl border border-brume bg-white">
        {orders.length > 0 ? (
          <ul className="divide-y divide-brume">
            {orders.map((order) => {
              const status = orderStatus(order.statut);
              const showProgress =
                order.statut === "en_cours" &&
                order.progression !== null &&
                order.progression >= 0 &&
                order.progression <= 100;
              return (
                <li key={order.id} className="flex flex-col gap-3 px-5 py-4">
                  <div className="flex items-start gap-3">
                    <NetworkBadge network={order.reseau ?? ""} className="size-10 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{order.service ?? "Commande"}</p>
                      <p className="text-xs text-nuit/60">
                        {order.reseau ? `${networkLabel(order.reseau)} · ` : ""}
                        {formatInteger(order.quantite)} · {formatDay(order.created_at)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <p className="text-sm font-semibold tabular-nums">{formatFcfa(order.prix_total)}</p>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.pill}`}>
                        {status.label}
                      </span>
                    </div>
                  </div>

                  {showProgress && (
                    <div
                      role="progressbar"
                      aria-label="Progression de la commande"
                      aria-valuenow={order.progression ?? 0}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-1.5 overflow-hidden rounded-full bg-brume"
                    >
                      <div className="h-full rounded-full bg-cobalt" style={{ width: `${order.progression}%` }} />
                    </div>
                  )}

                  {order.lien && (
                    <p className="truncate text-xs text-nuit/60">
                      {isHttpUrl(order.lien) ? (
                        <a
                          href={order.lien}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-nuit/30 underline-offset-2"
                        >
                          {order.lien}
                        </a>
                      ) : (
                        order.lien
                      )}
                    </p>
                  )}

                  {order.note_client && (
                    <p className="rounded-lg bg-fond px-3 py-2 text-sm text-nuit/80">
                      <span className="font-medium">Message du support : </span>
                      {order.note_client}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-nuit/60">
              {filter.key === "toutes" ? "Aucune commande pour l’instant." : "Aucune commande dans cette catégorie."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
