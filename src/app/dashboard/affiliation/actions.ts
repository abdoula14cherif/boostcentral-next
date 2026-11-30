"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formatFcfa } from "@/lib/format";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { saleLinkSchema } from "@/lib/validation/affiliate";
import { saveSaleLink, transferEarnings } from "@/services/affiliate";

export type AffiliateState = { error?: string; success?: string };

async function requireUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/dashboard/affiliation");
  return user.id;
}

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function saveLinkAction(_: AffiliateState, formData: FormData): Promise<AffiliateState> {
  const userId = await requireUserId();

  const limit = rateLimit(`sale-link:${userId}`, 30, 60_000);
  if (!limit.allowed) return { error: "Trop de modifications. Patiente un instant." };

  const parsed = saleLinkSchema.safeParse({ productId: text(formData, "productId"), price: text(formData, "price") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Valeurs invalides." };

  try {
    const result = await saveSaleLink(userId, parsed.data.productId, parsed.data.price);
    if (!result.ok) return { error: result.message };
  } catch (error) {
    logger.error("affiliate.link_failed", { userId, message: error instanceof Error ? error.message : "unknown" });
    return { error: "Impossible d’enregistrer ton lien." };
  }

  revalidatePath("/dashboard/affiliation");
  return { success: "Lien enregistré." };
}

export async function transferEarningsAction(_: AffiliateState): Promise<AffiliateState> {
  const userId = await requireUserId();

  const limit = rateLimit(`earnings-transfer:${userId}`, 5, 60_000);
  if (!limit.allowed) return { error: "Trop de tentatives. Patiente un instant." };

  try {
    const amount = await transferEarnings(userId);
    if (amount <= 0) return { error: "Aucun gain à transférer." };

    logger.info("affiliate.earnings_transferred", { userId, amount });
    revalidatePath("/dashboard", "layout");
    return { success: `${formatFcfa(amount)} ajoutés à ton solde.` };
  } catch (error) {
    logger.error("affiliate.transfer_failed", { userId, message: error instanceof Error ? error.message : "unknown" });
    return { error: "Transfert impossible. Réessaie." };
  }
}
