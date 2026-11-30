import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type PromoCheck =
  | { ok: true; promo: { id: string; code: string; bonusPct: number } }
  | { ok: false; message: string };

export async function checkPromoCode(code: string, userId: string): Promise<PromoCheck> {
  const { data: promo, error } = await supabaseAdmin
    .from("promo_codes")
    .select("id, code, actif, bonus_pct, max_utilisations, utilisations_count, date_expiration")
    .eq("code", code)
    .maybeSingle();

  if (error || !promo) return { ok: false, message: "Code promo invalide." };
  if (!promo.actif) return { ok: false, message: "Ce code promo n’est plus actif." };

  if (promo.max_utilisations !== null && (promo.utilisations_count ?? 0) >= promo.max_utilisations) {
    return { ok: false, message: "Ce code promo a atteint sa limite d’utilisation." };
  }
  if (promo.date_expiration && new Date(promo.date_expiration) < new Date()) {
    return { ok: false, message: "Ce code promo a expiré." };
  }

  const { data: usage, error: usageError } = await supabaseAdmin
    .from("promo_utilisations")
    .select("code_id")
    .eq("user_id", userId)
    .eq("code_id", promo.id)
    .limit(1);

  if (usageError || (usage && usage.length > 0)) {
    return { ok: false, message: "Tu as déjà utilisé ce code promo." };
  }

  return {
    ok: true,
    promo: { id: String(promo.id), code: promo.code, bonusPct: Number(promo.bonus_pct) },
  };
}
