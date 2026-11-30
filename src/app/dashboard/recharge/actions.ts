"use server";

import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { rechargeSchema } from "@/lib/validation/recharge";
import { checkPromoCode } from "@/services/promo";
import { createPendingRecharge } from "@/services/recharges";

export type CheckoutPayload = {
  action: string;
  fields: Record<string, string>;
};

export type RechargeState = {
  error?: string;
  success?: string;
  checkout?: CheckoutPayload;
};

export async function initiateRecharge(
  _: RechargeState,
  formData: FormData
): Promise<RechargeState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email;
  if (!user || !email) redirect("/auth/login?next=/dashboard/recharge");

  if (!env.SOLEASPAY_API_KEY) {
    return { error: "Le paiement en ligne n’est pas disponible pour le moment." };
  }

  const limit = rateLimit(`recharge:${user.id}`, 10, 600_000);
  if (!limit.allowed) {
    return { error: `Trop de tentatives. Réessaie dans ${limit.retryAfter} s.` };
  }

  const parsed = rechargeSchema.safeParse({
    amount: formData.get("amount"),
    promoCode: formData.get("promoCode") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }

  const { amount, promoCode } = parsed.data;

  if (promoCode) {
    const check = await checkPromoCode(promoCode, user.id);
    if (!check.ok) return { error: check.message };
  }

  try {
    const orderId = await createPendingRecharge({ userId: user.id, email, amount, promoCode });
    logger.info("recharge.pending_created", { orderId, userId: user.id, amount });

    const base = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
    return {
      checkout: {
        action: env.SOLEASPAY_CHECKOUT_URL,
        fields: {
          apiKey: env.SOLEASPAY_API_KEY,
          amount: String(amount),
          currency: "XAF",
          orderId,
          description: "Recharge Boost Central",
          shopName: "Boost Central",
          successUrl: `${base}/dashboard/recharge/receive`,
          failureUrl: `${base}/dashboard/recharge/failed`,
        },
      },
    };
  } catch (error) {
    logger.error("recharge.create_failed", {
      userId: user.id,
      message: error instanceof Error ? error.message : "unknown",
    });
    return { error: "Impossible d’enregistrer la recharge. Réessaie." };
  }
}
