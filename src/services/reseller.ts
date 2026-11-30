import "server-only";
import { z } from "zod";
import { FAILED_STATUSES } from "@/lib/order-status";
import { RESELLER_ACTIVATION_PRICE, type ResellerModel } from "@/lib/reseller";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { ShopSettings } from "@/lib/validation/reseller";
import { getPublicCatalog } from "@/services/catalog";

const profileSchema = z.object({
  est_revendeur: z.boolean().nullable(),
  revendeur_slug: z.string().nullable(),
  revendeur_modele: z.string().nullable(),
  revendeur_commission_pct: z.coerce.number().nullable(),
  boutique_nom: z.string().nullable(),
  boutique_slogan: z.string().nullable(),
  boutique_message_accueil: z.string().nullable(),
  boutique_a_propos: z.string().nullable(),
  boutique_theme: z.string().nullable(),
  boutique_whatsapp: z.string().nullable(),
  boutique_email: z.string().nullable(),
});

const SHOP_COLUMNS =
  "est_revendeur, revendeur_slug, revendeur_modele, revendeur_commission_pct, boutique_nom, boutique_slogan, boutique_message_accueil, boutique_a_propos, boutique_theme, boutique_whatsapp, boutique_email";

export type ResellerProfile = {
  isReseller: boolean;
  slug: string | null;
  model: ResellerModel | null;
  commissionPct: number;
  shop: {
    name: string;
    slogan: string;
    welcome: string;
    about: string;
    theme: string;
    whatsapp: string;
    email: string;
  };
};

function toResellerProfile(row: z.infer<typeof profileSchema>): ResellerProfile {
  const model = row.revendeur_modele === "marge" || row.revendeur_modele === "commission" ? row.revendeur_modele : null;
  return {
    isReseller: Boolean(row.est_revendeur),
    slug: row.revendeur_slug,
    model,
    commissionPct: row.revendeur_commission_pct ?? 0,
    shop: {
      name: row.boutique_nom ?? "",
      slogan: row.boutique_slogan ?? "",
      welcome: row.boutique_message_accueil ?? "",
      about: row.boutique_a_propos ?? "",
      theme: row.boutique_theme ?? "bleu",
      whatsapp: row.boutique_whatsapp ?? "",
      email: row.boutique_email ?? "",
    },
  };
}

export async function getResellerProfile(userId: string): Promise<ResellerProfile | null> {
  const { data, error } = await supabaseAdmin.from("profiles").select(SHOP_COLUMNS).eq("id", userId).maybeSingle();
  if (error || !data) return null;
  const parsed = profileSchema.safeParse(data);
  return parsed.success ? toResellerProfile(parsed.data) : null;
}

const ACTIVATION_ERRORS: Record<string, string> = {
  invalid_model: "Choisis un modèle de gain.",
  invalid_slug: "Identifiant invalide : 4 à 30 caractères, lettres minuscules, chiffres et tirets.",
  already_reseller: "Tu es déjà revendeur.",
  slug_taken: "Cet identifiant est déjà pris, choisis-en un autre.",
  insufficient_balance: "Solde insuffisant pour activer le mode revendeur.",
  profile_not_found: "Compte introuvable.",
};

export async function activateReseller(
  userId: string,
  slug: string,
  model: ResellerModel
): Promise<{ ok: true } | { ok: false; message: string }> {
  const { error } = await supabaseAdmin.rpc("activate_reseller", {
    p_user_id: userId,
    p_slug: slug,
    p_model: model,
    p_price: RESELLER_ACTIVATION_PRICE,
  });
  if (!error) return { ok: true };

  const code = Object.keys(ACTIVATION_ERRORS).find((key) => error.message.includes(key));
  if (code) return { ok: false, message: ACTIVATION_ERRORS[code] };
  if (error.message.includes("profiles_revendeur_slug_key")) {
    return { ok: false, message: ACTIVATION_ERRORS.slug_taken };
  }
  throw error;
}

export async function getResellerStats(userId: string) {
  const [clients, gains] = await Promise.all([
    supabaseAdmin
      .from("revendeur_clients")
      .select("client_id", { count: "exact", head: true })
      .eq("revendeur_id", userId),
    supabaseAdmin.from("revendeur_gains").select("montant").eq("revendeur_id", userId).limit(20000),
  ]);

  const gainsTotal = (gains.data ?? []).reduce((sum, row) => sum + Number(row.montant ?? 0), 0);
  return { clientCount: clients.count ?? 0, gainsTotal };
}

export async function listResellerPrices(userId: string): Promise<Map<string, number>> {
  const { data, error } = await supabaseAdmin
    .from("revendeur_prix")
    .select("service_id, prix_fcfa")
    .eq("revendeur_id", userId);
  if (error) throw error;
  return new Map((data ?? []).map((row) => [String(row.service_id), Number(row.prix_fcfa)]));
}

const PRICE_ERRORS: Record<string, string> = {
  not_allowed: "Action non autorisée.",
  service_not_found: "Service introuvable.",
  price_below_base: "Ton prix doit être supérieur ou égal au prix de base.",
};

export async function setResellerPrice(
  userId: string,
  serviceId: number,
  pricePer1000: number
): Promise<{ ok: true } | { ok: false; message: string }> {
  const unitPrice = Math.round((pricePer1000 / 1000) * 1e6) / 1e6;
  const { error } = await supabaseAdmin.rpc("set_reseller_price", {
    p_user_id: userId,
    p_service_id: serviceId,
    p_price: unitPrice,
  });
  if (!error) return { ok: true };

  const code = Object.keys(PRICE_ERRORS).find((key) => error.message.includes(key));
  if (code) return { ok: false, message: PRICE_ERRORS[code] };
  throw error;
}

export async function removeResellerPrice(userId: string, serviceId: number) {
  const { error } = await supabaseAdmin
    .from("revendeur_prix")
    .delete()
    .eq("revendeur_id", userId)
    .eq("service_id", serviceId);
  if (error) throw error;
}

export type ResellerClient = {
  id: string;
  email: string;
  since: string;
  orders: number;
  spent: number;
};

async function loadClients(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("revendeur_clients")
    .select("client_id, created_at")
    .eq("revendeur_id", userId)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: String(row.client_id), since: String(row.created_at ?? "") }));
}

async function loadEmails(ids: string[]) {
  if (ids.length === 0) return new Map<string, string>();
  const { data, error } = await supabaseAdmin.from("profiles").select("id, email").in("id", ids);
  if (error) throw error;
  return new Map((data ?? []).map((row) => [String(row.id), String(row.email ?? "?")]));
}

export async function listResellerClients(userId: string): Promise<ResellerClient[]> {
  const clients = await loadClients(userId);
  const ids = clients.map((client) => client.id);
  if (ids.length === 0) return [];

  const [emails, orders] = await Promise.all([
    loadEmails(ids),
    supabaseAdmin.from("commandes").select("user_id, statut, prix_total").in("user_id", ids).limit(5000),
  ]);

  const totals = new Map<string, { orders: number; spent: number }>();
  for (const row of orders.data ?? []) {
    if (FAILED_STATUSES.includes(String(row.statut))) continue;
    const entry = totals.get(String(row.user_id)) ?? { orders: 0, spent: 0 };
    entry.orders += 1;
    entry.spent += Number(row.prix_total ?? 0);
    totals.set(String(row.user_id), entry);
  }

  return clients.map((client) => ({
    id: client.id,
    email: emails.get(client.id) ?? "?",
    since: client.since,
    orders: totals.get(client.id)?.orders ?? 0,
    spent: totals.get(client.id)?.spent ?? 0,
  }));
}

export type ResellerOrder = {
  id: string;
  email: string;
  network: string | null;
  service: string | null;
  quantity: number;
  total: number;
  status: string;
  createdAt: string;
  gain: number;
};

export async function listResellerOrders(userId: string): Promise<ResellerOrder[]> {
  const clients = await loadClients(userId);
  const ids = clients.map((client) => client.id);
  if (ids.length === 0) return [];

  const [emails, orders, gains] = await Promise.all([
    loadEmails(ids),
    supabaseAdmin
      .from("commandes")
      .select("id, user_id, reseau, service, quantite, prix_total, statut, created_at")
      .in("user_id", ids)
      .order("created_at", { ascending: false })
      .limit(200),
    supabaseAdmin.from("revendeur_gains").select("order_id, montant").eq("revendeur_id", userId).limit(5000),
  ]);

  const gainByOrder = new Map((gains.data ?? []).map((row) => [String(row.order_id), Number(row.montant ?? 0)]));

  return (orders.data ?? []).map((row) => ({
    id: String(row.id),
    email: emails.get(String(row.user_id)) ?? "?",
    network: row.reseau ?? null,
    service: row.service ?? null,
    quantity: Number(row.quantite ?? 0),
    total: Number(row.prix_total ?? 0),
    status: String(row.statut),
    createdAt: String(row.created_at),
    gain: gainByOrder.get(String(row.id)) ?? 0,
  }));
}

export async function updateShop(userId: string, settings: ShopSettings) {
  const { error } = await supabaseAdmin
    .from("profiles")
    .update({
      boutique_nom: settings.name,
      boutique_slogan: settings.slogan,
      boutique_message_accueil: settings.welcome,
      boutique_a_propos: settings.about,
      boutique_theme: settings.theme,
      boutique_whatsapp: settings.whatsapp,
      boutique_email: settings.email,
    })
    .eq("id", userId)
    .eq("est_revendeur", true);
  if (error) throw error;
}

export type PublicShop = {
  slug: string;
  model: ResellerModel;
  shop: ResellerProfile["shop"];
  groups: { network: string; items: { id: string; name: string; pricePer1000: number }[] }[];
};

export async function getPublicShop(slug: string): Promise<PublicShop | null> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select(`id, ${SHOP_COLUMNS}`)
    .eq("revendeur_slug", slug)
    .eq("est_revendeur", true)
    .maybeSingle();
  if (error || !data) return null;

  const parsed = profileSchema.safeParse(data);
  if (!parsed.success) return null;
  const reseller = toResellerProfile(parsed.data);
  if (!reseller.model) return null;

  const catalog = await getPublicCatalog();
  const custom = reseller.model === "marge" ? await listResellerPrices(String(data.id)) : null;

  const byNetwork = new Map<string, { id: string; name: string; pricePer1000: number }[]>();
  for (const service of catalog) {
    const unitPrice = custom ? custom.get(service.id) : service.prix_fcfa;
    if (unitPrice === undefined) continue;
    const list = byNetwork.get(service.reseau) ?? [];
    list.push({ id: service.id, name: service.categorie, pricePer1000: Math.round(unitPrice * 1000) });
    byNetwork.set(service.reseau, list);
  }

  return {
    slug,
    model: reseller.model,
    shop: reseller.shop,
    groups: [...byNetwork].map(([network, items]) => ({ network, items })),
  };
}
