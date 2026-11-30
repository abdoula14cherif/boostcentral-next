"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/auth/actions";
import { formatFcfa, formatInteger } from "@/lib/format";
import { logger } from "@/lib/logger";
import { MIN_CONVERSION_POINTS } from "@/lib/referral";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function convertPoints(_: FormState): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/dashboard/parrainage");

  const limit = rateLimit(`convert:${user.id}`, 5, 60_000);
  if (!limit.allowed) return { error: "Trop de tentatives. Réessaie dans un instant." };

  const { data, error } = await supabaseAdmin.rpc("convert_points", {
    p_user_id: user.id,
    p_min: MIN_CONVERSION_POINTS,
  });

  if (error) {
    logger.error("referral.convert_failed", { userId: user.id, message: error.message });
    return { error: "Conversion impossible. Réessaie." };
  }

  const converted = Number(data ?? 0);
  if (converted <= 0) {
    return { error: `Il faut au moins ${MIN_CONVERSION_POINTS} points pour convertir.` };
  }

  logger.info("referral.points_converted", { userId: user.id, converted });
  revalidatePath("/dashboard", "layout");
  return { success: `${formatInteger(converted)} points convertis en ${formatFcfa(converted)}.` };
}
