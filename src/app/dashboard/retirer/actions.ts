"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { withdrawalSchema } from "@/lib/validation/affiliate";
import { requestWithdrawal } from "@/services/affiliate";

export type WithdrawState = { error?: string; success?: string };

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function withdrawAction(_: WithdrawState, formData: FormData): Promise<WithdrawState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/dashboard/retirer");

  const limit = rateLimit(`withdraw:${user.id}`, 5, 600_000);
  if (!limit.allowed) return { error: "Trop de demandes. Réessaie dans quelques minutes." };

  const parsed = withdrawalSchema.safeParse({
    amount: text(formData, "amount"),
    method: text(formData, "method"),
    number: text(formData, "number"),
    source: text(formData, "source") || "earnings",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    const result = await requestWithdrawal(
      user.id,
      parsed.data.amount,
      parsed.data.method,
      parsed.data.number,
      parsed.data.source
    );
    if (!result.ok) return { error: result.message };
  } catch (error) {
    logger.error("withdraw.failed", { userId: user.id, message: error instanceof Error ? error.message : "unknown" });
    return { error: "Demande impossible. Réessaie." };
  }

  logger.info("withdraw.requested", { userId: user.id, amount: parsed.data.amount, source: parsed.data.source });
  revalidatePath("/dashboard", "layout");
  return { success: "Demande envoyée. Traitement sous 24 à 48 h." };
}
