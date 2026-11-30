import Link from "next/link";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatDateTime, formatFcfa, formatInteger } from "@/lib/format";
import { orderStatus } from "@/lib/order-status";
import { listOrders } from "@/services/admin";
import { OrderForm } from "./order-form";

export const metadata = { title: "Commandes" };

const TABS = [
  { key: "a-traiter", label: "À traiter", statuses: ["en_attente", "en_cours"] },
  { key: "terminees", label: "Terminées", statuses: ["termine"] },
  { key: "refusees", label: "Refusées", statuses: ["refuse", "echec"] },
  { key: "toutes", label: "Toutes", statuses: null },
];

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const { statut } = await searchParams;
  const current = TABS.find((tab) => tab.key === statut) ?? TABS[0];
  const orders = await listOrders(current.statuses);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Commandes</h1>

      <nav aria-label="Filtrer" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="flex w-max gap-2">
          {TABS.map((tab) => (
            <li key={tab.key}>
              <Link
                href={`/admin/commandes?statut=${tab.key}`}
                aria-current={tab.key === current.key ? "page" : undefined}
                className={`block rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  tab.key === current.key
                    ? "border-nuit bg-nuit text-white"
                    : "border-brume bg-white text-nuit/70 hover:border-nuit/40"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {orders.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => {
            const status = orderStatus(order.statut);
            return (
              <li key={order.id} className="flex flex-col gap-3 rounded-2xl border border-brume bg-white p-5">
                <div className="flex items-start gap-3">
                  <NetworkBadge network={order.reseau ?? ""} className="size-10 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      #{order.id.slice(0, 8)} · {order.service ?? "Commande"}
                    </p>
                    <p className="truncate text-xs text-nuit/60">
                      {order.user_email ?? "?"} · {order.reseau ? `${networkLabel(order.reseau)} · ` : ""}
                      {formatInteger(order.quantite)} · {formatDateTime(order.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <p className="text-sm font-semibold tabular-nums">{formatFcfa(order.prix_total)}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.pill}`}>{status.label}</span>
                  </div>
                </div>

                {order.lien && (
                  <p className="break-all text-xs text-nuit/70">
                    {isHttpUrl(order.lien) ? (
                      <a href={order.lien} target="_blank" rel="noopener noreferrer" className="underline">
                        {order.lien}
                      </a>
                    ) : (
                      order.lien
                    )}
                  </p>
                )}
                {order.commentaires && (
                  <p className="whitespace-pre-wrap rounded-lg bg-fond px-3 py-2 text-xs text-nuit/70">
                    {order.commentaires}
                  </p>
                )}
                {order.note_admin && (
                  <p className="rounded-lg bg-amber-50 px-3 py-2 font-mono text-xs text-amber-900">
                    Note interne : {order.note_admin}
                  </p>
                )}

                <OrderForm order={order} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-2xl border border-brume bg-white px-5 py-8 text-center text-sm text-nuit/60">
          Aucune commande dans cette catégorie.
        </p>
      )}
    </div>
  );
}
