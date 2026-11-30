import "server-only";
import { dispatchOrder } from "@/services/dispatch";
import { checkLowBalance, notifyAdminNewOrder, notifyOrderPlaced } from "@/services/notify";
import type { PlacedOrder } from "@/services/orders";

export async function afterOrderPlaced(userId: string, order: PlacedOrder) {
  await dispatchOrder(order);
  await Promise.allSettled([notifyOrderPlaced(userId, order), notifyAdminNewOrder(userId, order)]);
  await checkLowBalance(userId);
}
