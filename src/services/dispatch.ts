import "server-only";
import { logger } from "@/lib/logger";
import { notifyProviderLow } from "@/services/notify";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { providerAdd, providerBalance, providerConfigured } from "@/services/boostci";
import type { PlacedOrder } from "@/services/orders";

const MIN_PROVIDER_BALANCE = 0.05;

async function annotate(orderId: string, patch: Record<string, string | number>) {
  const { error } = await supabaseAdmin.from("commandes").update(patch).eq("id", orderId);
  if (error) logger.error("dispatch.annotate_failed", { orderId, message: error.message });
}

export async function dispatchOrder(order: PlacedOrder) {
  if (!order.providerServiceId) return;

  if (!providerConfigured) {
    await annotate(order.id, { note_admin: "⚠️ BOOSTCI non configuré - Traiter manuellement" });
    return;
  }

  try {
    const balance = await providerBalance();
    if (balance < MIN_PROVIDER_BALANCE) {
      await annotate(order.id, {
        note_admin: `⚠️ SOLDE BOOSTCI INSUFFISANT (${balance}$) - Traiter manuellement`,
      });
      logger.warn("dispatch.provider_balance_low", { orderId: order.id, balance });
      await notifyProviderLow(balance);
      return;
    }

    const result = await providerAdd(order.providerServiceId, order.link, order.quantity, order.comments);

    if (result.order !== undefined) {
      await annotate(order.id, {
        statut: "en_cours",
        progression: 0,
        note_admin: `✅ BOOSTCI order ID: ${result.order}`,
      });
      logger.info("dispatch.provider_ok", { orderId: order.id, providerOrder: result.order });
      return;
    }

    await annotate(order.id, {
      note_admin: `❌ BOOSTCI ECHEC: ${result.error ?? "Erreur inconnue"} - Traiter manuellement`,
    });
    logger.error("dispatch.provider_failed", { orderId: order.id, error: result.error });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";
    await annotate(order.id, { note_admin: `❌ EXCEPTION BOOSTCI: ${message} - Traiter manuellement` });
    logger.error("dispatch.exception", { orderId: order.id, message });
  }
}
