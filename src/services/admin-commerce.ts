import "server-only";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { ProductInput } from "@/lib/validation/affiliate";

type Failure = { ok: false; message: string };

export async function getCommerceOverview() {
  const count = { count: "exact" as const, head: true };
  const [sales, withdrawals] = await Promise.all([
    supabaseAdmin.from("produits_ventes").select("id", count).eq("statut", "en_attente"),
    supabaseAdmin.from("retraits").select("id", count).eq("statut", "en_attente"),
  ]);
  return { pendingSales: sales.count ?? 0, pendingWithdrawals: withdrawals.count ?? 0 };
}

export type AdminSale = {
  id: string;
  product: string;
  seller: string;
  buyer: string;
  amount: number;
  gain: number;
  reference: string;
  status: string;
  createdAt: string;
};

export async function listSales(status: string): Promise<AdminSale[]> {
  const { data, error } = await supabaseAdmin
    .from("produits_ventes")
    .select("id, produit_id, user_id, acheteur_email, montant_paye, gain_affilie, reference, statut, created_at")
    .eq("statut", status)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;

  const rows = data ?? [];
  const productIds = [...new Set(rows.map((row) => row.produit_id))];
  const sellerIds = [...new Set(rows.map((row) => row.user_id))];

  const [products, sellers] = await Promise.all([
    productIds.length ? supabaseAdmin.from("produits").select("id, nom").in("id", productIds) : { data: [] },
    sellerIds.length ? supabaseAdmin.from("profiles").select("id, email").in("id", sellerIds) : { data: [] },
  ]);

  const productNames = new Map((products.data ?? []).map((row) => [String(row.id), String(row.nom)]));
  const sellerEmails = new Map((sellers.data ?? []).map((row) => [String(row.id), String(row.email ?? "?")]));

  return rows.map((row) => ({
    id: String(row.id),
    product: productNames.get(String(row.produit_id)) ?? "Produit",
    seller: sellerEmails.get(String(row.user_id)) ?? "?",
    buyer: String(row.acheteur_email ?? "?"),
    amount: Number(row.montant_paye ?? 0),
    gain: Number(row.gain_affilie ?? 0),
    reference: String(row.reference),
    status: String(row.statut),
    createdAt: String(row.created_at),
  }));
}

export async function confirmSale(reference: string): Promise<{ ok: true; gain: number } | Failure> {
  const { data, error } = await supabaseAdmin.rpc("confirm_sale", { p_reference: reference });
  if (error) throw error;

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return { ok: false, message: "Vente déjà traitée ou introuvable." };
  return { ok: true, gain: Number(row.gain ?? 0) };
}

export async function cancelSale(reference: string): Promise<{ ok: true } | Failure> {
  const { data, error } = await supabaseAdmin
    .from("produits_ventes")
    .update({ statut: "annule" })
    .eq("reference", reference)
    .eq("statut", "en_attente")
    .select("id");
  if (error) throw error;
  return data && data.length > 0 ? { ok: true } : { ok: false, message: "Vente déjà traitée." };
}

export type AdminWithdrawal = {
  id: string;
  email: string;
  amount: number;
  method: string;
  number: string;
  source: string;
  status: string;
  createdAt: string;
};

export async function listWithdrawals(status: string): Promise<AdminWithdrawal[]> {
  const { data, error } = await supabaseAdmin
    .from("retraits")
    .select("id, user_email, montant, moyen, numero, source, statut, created_at")
    .eq("statut", status)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: String(row.id),
    email: String(row.user_email ?? "?"),
    amount: Number(row.montant ?? 0),
    method: String(row.moyen ?? ""),
    number: String(row.numero ?? ""),
    source: String(row.source ?? "balance"),
    status: String(row.statut),
    createdAt: String(row.created_at),
  }));
}

const WITHDRAWAL_ERRORS: Record<string, string> = {
  withdrawal_not_found: "Retrait introuvable.",
  already_processed: "Retrait déjà traité.",
  invalid_decision: "Décision invalide.",
};

export async function processWithdrawal(
  id: string,
  decision: "valider" | "refuser"
): Promise<{ ok: true; refunded: number } | Failure> {
  const { data, error } = await supabaseAdmin.rpc("admin_process_withdrawal", { p_id: id, p_decision: decision });
  if (error) {
    const code = Object.keys(WITHDRAWAL_ERRORS).find((key) => error.message.includes(key));
    if (code) return { ok: false, message: WITHDRAWAL_ERRORS[code] };
    throw error;
  }
  return { ok: true, refunded: Number(data ?? 0) };
}

const adminProduct = z.object({
  id: z.coerce.string(),
  nom: z.string(),
  description: z.string().nullable(),
  image_url: z.string().nullable(),
  prix_plateforme: z.coerce.number(),
  lien_livraison: z.string().nullable(),
  actif: z.boolean().nullable(),
});

export type AdminProduct = z.infer<typeof adminProduct>;

export async function listAllProducts(): Promise<AdminProduct[]> {
  const { data, error } = await supabaseAdmin
    .from("produits")
    .select("id, nom, description, image_url, prix_plateforme, lien_livraison, actif")
    .order("id", { ascending: false });
  if (error) throw error;
  return z.array(adminProduct).parse(data ?? []);
}

function productColumns(input: ProductInput) {
  return {
    nom: input.name,
    description: input.description,
    prix_plateforme: input.price,
    lien_livraison: input.deliveryUrl,
    image_url: input.imageUrl,
  };
}

export async function createProduct(input: ProductInput) {
  const { error } = await supabaseAdmin.from("produits").insert({ ...productColumns(input), actif: true });
  if (error) throw error;
}

export async function updateProduct(id: string, input: ProductInput) {
  const { error } = await supabaseAdmin.from("produits").update(productColumns(input)).eq("id", id);
  if (error) throw error;
}

export async function setProductActive(id: string, active: boolean) {
  const { error } = await supabaseAdmin.from("produits").update({ actif: active }).eq("id", id);
  if (error) throw error;
}
