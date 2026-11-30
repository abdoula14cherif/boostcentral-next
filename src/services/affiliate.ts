import "server-only";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

const REFERENCE = /^[0-9a-f-]{36}$/i;
const isHttp = (value: unknown): value is string => typeof value === "string" && /^https?:\/\//i.test(value);

const productRow = z.object({
  id: z.coerce.string(),
  nom: z.string(),
  description: z.string().nullable(),
  image_url: z.string().nullable(),
  prix_plateforme: z.coerce.number(),
});

export type Product = z.infer<typeof productRow>;
type Failure = { ok: false; message: string };

export async function listProducts(): Promise<Product[]> {
  const { data, error } = await supabaseAdmin
    .from("produits")
    .select("id, nom, description, image_url, prix_plateforme")
    .eq("actif", true)
    .order("id");
  if (error) throw error;
  return z.array(productRow).parse(data ?? []);
}

export async function listMyLinks(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("produits_liens")
    .select("produit_id, slug, prix_vente")
    .eq("user_id", userId);
  if (error) throw error;
  return new Map(
    (data ?? []).map((row) => [String(row.produit_id), { slug: String(row.slug), price: Number(row.prix_vente) }])
  );
}

const LINK_ERRORS: Record<string, string> = {
  product_not_found: "Produit introuvable ou inactif.",
  price_below_platform: "Ton prix ne peut pas être inférieur au prix de la plateforme.",
};

export async function saveSaleLink(userId: string, productId: string, price: number): Promise<{ ok: true; slug: string } | Failure> {
  const { data, error } = await supabaseAdmin.rpc("upsert_sale_link", {
    p_user_id: userId,
    p_product_id: productId,
    p_price: price,
  });
  if (!error) return { ok: true, slug: String(data) };

  const code = Object.keys(LINK_ERRORS).find((key) => error.message.includes(key));
  if (code) return { ok: false, message: LINK_ERRORS[code] };
  throw error;
}

export async function getEarnings(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("solde_affilie, balance, est_revendeur")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return {
    earnings: Number(data?.solde_affilie ?? 0),
    balance: Number(data?.balance ?? 0),
    isReseller: Boolean(data?.est_revendeur),
  };
}

export async function getAffiliateStats(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("produits_ventes")
    .select("produit_id, montant_paye, gain_affilie, statut, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;

  const rows = data ?? [];
  const paid = rows.filter((row) => row.statut === "valide");
  const recent = rows.slice(0, 8);
  const ids = [...new Set(recent.map((row) => row.produit_id))];

  const names = new Map<string, string>();
  if (ids.length > 0) {
    const { data: products } = await supabaseAdmin.from("produits").select("id, nom").in("id", ids);
    for (const product of products ?? []) names.set(String(product.id), String(product.nom));
  }

  return {
    sales: paid.length,
    earned: paid.reduce((sum, row) => sum + Number(row.gain_affilie ?? 0), 0),
    recent: recent.map((row) => ({
      product: names.get(String(row.produit_id)) ?? "Produit",
      amount: Number(row.montant_paye ?? 0),
      gain: Number(row.gain_affilie ?? 0),
      status: String(row.statut),
      createdAt: String(row.created_at),
    })),
  };
}

export async function transferEarnings(userId: string): Promise<number> {
  const { data, error } = await supabaseAdmin.rpc("transfer_earnings", { p_user_id: userId });
  if (error) throw error;
  return Number(data ?? 0);
}

const WITHDRAWAL_ERRORS: Record<string, string> = {
  amount_too_low: "Montant minimum de retrait : 1 000 FCFA.",
  invalid_method: "Moyen de paiement invalide.",
  invalid_number: "Numéro invalide.",
  invalid_source: "Source invalide.",
  insufficient_funds: "Fonds insuffisants.",
  not_allowed: "Le retrait depuis le solde principal est réservé aux revendeurs.",
  profile_not_found: "Compte introuvable.",
};

export async function requestWithdrawal(
  userId: string,
  amount: number,
  method: string,
  number: string,
  source: string
): Promise<{ ok: true } | Failure> {
  const { error } = await supabaseAdmin.rpc("request_withdrawal", {
    p_user_id: userId,
    p_amount: amount,
    p_method: method,
    p_number: number,
    p_source: source,
  });
  if (!error) return { ok: true };

  const code = Object.keys(WITHDRAWAL_ERRORS).find((key) => error.message.includes(key));
  if (code) return { ok: false, message: WITHDRAWAL_ERRORS[code] };
  throw error;
}

export async function listWithdrawals(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("retraits")
    .select("montant, moyen, statut, source, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    amount: Number(row.montant ?? 0),
    method: String(row.moyen ?? ""),
    status: String(row.statut),
    source: String(row.source ?? "balance"),
    createdAt: String(row.created_at),
  }));
}

export async function getPublicProduct(slug: string) {
  const { data: link, error } = await supabaseAdmin
    .from("produits_liens")
    .select("produit_id, prix_vente")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !link) return null;

  const { data: product } = await supabaseAdmin
    .from("produits")
    .select("nom, description, image_url, actif")
    .eq("id", link.produit_id)
    .maybeSingle();
  if (!product?.actif) return null;

  return {
    name: String(product.nom),
    description: (product.description as string | null) ?? "",
    imageUrl: typeof product.image_url === "string" && /^https:\/\//i.test(product.image_url) ? product.image_url : null,
    price: Number(link.prix_vente),
  };
}

const SALE_ERRORS: Record<string, string> = {
  invalid_email: "Adresse email invalide.",
  link_not_found: "Ce lien de vente n’existe plus ou le produit n’est plus disponible.",
};

export async function initSale(
  slug: string,
  email: string
): Promise<{ ok: true; reference: string; amount: number; productName: string } | Failure> {
  const { data, error } = await supabaseAdmin.rpc("init_sale", { p_slug: slug, p_email: email });
  if (error) {
    const code = Object.keys(SALE_ERRORS).find((key) => error.message.includes(key));
    if (code) return { ok: false, message: SALE_ERRORS[code] };
    throw error;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error("init_sale: réponse vide");
  return { ok: true, reference: String(row.reference), amount: Number(row.amount), productName: String(row.product_name) };
}

export async function getSaleStatus(reference: string) {
  if (!REFERENCE.test(reference)) return null;

  const { data: sale } = await supabaseAdmin
    .from("produits_ventes")
    .select("produit_id, statut")
    .eq("reference", reference)
    .maybeSingle();
  if (!sale) return null;

  const { data: product } = await supabaseAdmin
    .from("produits")
    .select("nom, lien_livraison")
    .eq("id", sale.produit_id)
    .maybeSingle();

  const paid = sale.statut === "valide";
  return {
    paid,
    cancelled: sale.statut === "annule",
    productName: product ? String(product.nom) : "",
    delivery: paid && isHttp(product?.lien_livraison) ? product.lien_livraison : null,
  };
}
