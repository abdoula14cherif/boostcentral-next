import "server-only";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { FAILED_STATUSES } from "@/lib/order-status";
import { createClient } from "@/lib/supabase/server";

const orderRow = z.object({
  reseau: z.string().nullable(),
  statut: z.string(),
  quantite: z.coerce.number(),
  prix_unitaire: z.coerce.number().nullable(),
  prix_total: z.coerce.number(),
});

const rechargeRow = z.object({ montant_fcfa: z.coerce.number() });

export type NetworkStat = {
  network: string;
  count: number;
  total: number;
  share: number;
};

export type UserStats = {
  orderCount: number;
  totalSpent: number;
  savings: number;
  totalRecharged: number;
  networks: NetworkStat[];
};

export async function getUserStats(): Promise<UserStats> {
  const supabase = await createClient();
  const [ordersResult, rechargesResult] = await Promise.all([
    supabase
      .from("commandes")
      .select("reseau, statut, quantite, prix_unitaire, prix_total")
      .limit(1000),
    supabase.from("recharges").select("montant_fcfa").eq("statut", "valide"),
  ]);

  if (ordersResult.error) logger.error("stats.orders_failed", { message: ordersResult.error.message });
  if (rechargesResult.error) {
    logger.error("stats.recharges_failed", { message: rechargesResult.error.message });
  }

  const parsedOrders = z.array(orderRow).safeParse(ordersResult.data ?? []);
  const parsedRecharges = z.array(rechargeRow).safeParse(rechargesResult.data ?? []);

  const orders = (parsedOrders.success ? parsedOrders.data : []).filter(
    (order) => !FAILED_STATUSES.includes(order.statut)
  );

  const byNetwork = new Map<string, { count: number; total: number }>();
  let totalSpent = 0;
  let savings = 0;

  for (const order of orders) {
    totalSpent += order.prix_total;
    savings += Math.max(0, (order.prix_unitaire ?? 0) * order.quantite - order.prix_total);

    const key = order.reseau ?? "autre";
    const entry = byNetwork.get(key) ?? { count: 0, total: 0 };
    entry.count += 1;
    entry.total += order.prix_total;
    byNetwork.set(key, entry);
  }

  const maxTotal = Math.max(1, ...[...byNetwork.values()].map((entry) => entry.total));
  const networks = [...byNetwork]
    .map(([network, entry]) => ({
      network,
      count: entry.count,
      total: entry.total,
      share: Math.round((entry.total / maxTotal) * 100),
    }))
    .sort((a, b) => b.total - a.total);

  return {
    orderCount: orders.length,
    totalSpent,
    savings,
    totalRecharged: (parsedRecharges.success ? parsedRecharges.data : []).reduce(
      (sum, row) => sum + row.montant_fcfa,
      0
    ),
    networks,
  };
}
