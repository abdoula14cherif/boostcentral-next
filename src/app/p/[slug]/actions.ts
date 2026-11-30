"use server";

import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { clientIp } from "@/lib/security/client-ip";
import { rateLimit } from "@/lib/security/rate-limit";
import { purchaseSchema } from "@/lib/validation/affiliate";
import { initSale } from "@/services/affiliate";

export type PurchaseState = {
  error?: string;
  checkout?: { action: string; fields: Record<string, string> };
};

export async function initSaleAction(_: PurchaseState, formData: FormData): Promise<PurchaseState> {
  if (!env.SOLEASPAY_API_KEY) {
    return { error: "Le paiement en ligne n’est pas disponible pour le moment." };
  }

  const ip = await clientIp();
  const limit = rateLimit(`sale:${ip}`, 5, 600_000);
  if (!limit.allowed) return { error: "Trop de tentatives. Réessaie dans quelques minutes." };

  const slugValue = formData.get("slug");
  const emailValue = formData.get("email");
  const parsed = purchaseSchema.safeParse({
    slug: typeof slugValue === "string" ? slugValue : "",
    email: typeof emailValue === "string" ? emailValue : "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    const sale = await initSale(parsed.data.slug, parsed.data.email);
    if (!sale.ok) return { error: sale.message };

    const base = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
    logger.info("sale.initiated", { reference: sale.reference, amount: sale.amount });

    return {
      checkout: {
        action: env.SOLEASPAY_CHECKOUT_URL,
        fields: {
          apiKey: env.SOLEASPAY_API_KEY,
          amount: String(Math.round(sale.amount)),
          currency: "XAF",
          orderId: sale.reference,
          description: `Achat : ${sale.productName}`.slice(0, 120),
          shopName: "Boost Central",
          successUrl: `${base}/p/${parsed.data.slug}?ref=${sale.reference}`,
          failureUrl: `${base}/p/${parsed.data.slug}?echec=1`,
        },
      },
    };
  } catch (error) {
    logger.error("sale.init_failed", { message: error instanceof Error ? error.message : "unknown" });
    return { error: "Impossible de démarrer le paiement. Réessaie." };
  }
}
