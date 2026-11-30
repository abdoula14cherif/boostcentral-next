"use server";

import { redirect } from "next/navigation";
import { logger } from "@/lib/logger";
import { verifyUnsubscribeToken } from "@/lib/mail/unsubscribe";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function unsubscribeAction(formData: FormData): Promise<void> {
  const token = formData.get("t");
  const userId = typeof token === "string" ? verifyUnsubscribeToken(token) : null;
  if (!userId) redirect("/desabonnement");

  const { error } = await supabaseAdmin.from("profiles").update({ email_optout: true }).eq("id", userId);
  if (error) {
    logger.error("unsubscribe.failed", { message: error.message });
    redirect("/desabonnement?erreur=1");
  }

  redirect("/desabonnement?ok=1");
}
