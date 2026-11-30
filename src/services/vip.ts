import "server-only";
import { getVipStatus } from "@/lib/vip";
import { createClient } from "@/lib/supabase/server";

export async function getCurrentVip() {
  const supabase = await createClient();
  const { data } = await supabase.from("recharges").select("montant_fcfa").eq("statut", "valide");
  const total = (data ?? []).reduce((sum, row) => sum + Number(row.montant_fcfa ?? 0), 0);
  return { total, ...getVipStatus(total) };
}
