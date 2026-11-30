import "server-only";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

const serviceRow = z.object({
  id: z.coerce.number(),
  reseau: z.string(),
  categorie: z.string(),
  prix_fcfa: z.coerce.number(),
  min_qte: z.coerce.number(),
  max_qte: z.coerce.number(),
  custom_comments: z.boolean().nullable().optional(),
});

export async function getBalance(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("balance")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return String(data?.balance ?? 0);
}

export async function listServices() {
  const { data, error } = await supabaseAdmin
    .from("services")
    .select("id, reseau, categorie, prix_fcfa, min_qte, max_qte, custom_comments")
    .eq("actif", true)
    .order("reseau")
    .order("categorie");
  if (error) throw error;

  return z
    .array(serviceRow)
    .parse(data ?? [])
    .map((item) => ({
      service: item.id,
      name: item.categorie,
      category: item.reseau,
      rate: item.prix_fcfa,
      min: item.min_qte,
      max: item.max_qte,
      type: item.custom_comments ? "Custom Comments" : "Default",
    }));
}

export async function getOrderStatus(userId: string, orderId: string) {
  const { data, error } = await supabaseAdmin
    .from("commandes")
    .select("prix_total, statut, quantite, progression")
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const quantity = Number(data.quantite ?? 0);
  const progress = Number(data.progression ?? 0);

  return {
    charge: String(data.prix_total),
    start_count: "0",
    status: data.statut,
    remains: String(Math.max(0, quantity - Math.floor((quantity * progress) / 100))),
    currency: "FCFA",
  };
}
