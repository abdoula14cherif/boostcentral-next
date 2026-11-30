import "server-only";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { settleRecharge } from "@/services/recharges";

type Result = { ok: true; message?: string } | { ok: false; message: string };

export async function audit(adminId: string, action: string, target: string, details: Record<string, unknown> = {}) {
  const { error } = await supabaseAdmin.from("admin_audit").insert({ admin_id: adminId, action, target, details });
  if (error) logger.error("admin.audit_failed", { action, message: error.message });
}

export async function getOverview() {
  const count = { count: "exact" as const, head: true };
  const [recharges, orders, tickets, users] = await Promise.all([
    supabaseAdmin.from("recharges").select("id", count).eq("statut", "en_attente"),
    supabaseAdmin.from("commandes").select("id", count).in("statut", ["en_attente", "en_cours"]),
    supabaseAdmin.from("tickets").select("id", count).eq("statut", "ouvert"),
    supabaseAdmin.from("profiles").select("id", count),
  ]);

  return {
    pendingRecharges: recharges.count ?? 0,
    openOrders: orders.count ?? 0,
    openTickets: tickets.count ?? 0,
    users: users.count ?? 0,
  };
}

const rechargeRow = z.object({
  id: z.coerce.string(),
  user_email: z.string().nullable(),
  montant_fcfa: z.coerce.number(),
  methode: z.string().nullable(),
  statut: z.string(),
  promo_code: z.string().nullable(),
  hash_tx: z.string().nullable(),
  note_admin: z.string().nullable(),
  created_at: z.string(),
});

export type AdminRecharge = z.infer<typeof rechargeRow>;

export async function listRecharges(status: string): Promise<AdminRecharge[]> {
  const { data, error } = await supabaseAdmin
    .from("recharges")
    .select("id, user_email, montant_fcfa, methode, statut, promo_code, hash_tx, note_admin, created_at")
    .eq("statut", status)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return z.array(rechargeRow).parse(data ?? []);
}

export async function validateRecharge(rechargeId: string, note: string): Promise<Result> {
  const { data: recharge, error } = await supabaseAdmin
    .from("recharges")
    .select("id, hash_tx, statut")
    .eq("id", rechargeId)
    .maybeSingle();
  if (error) throw error;
  if (!recharge) return { ok: false, message: "Recharge introuvable." };
  if (recharge.statut !== "en_attente") return { ok: false, message: "Recharge déjà traitée." };
  if (!recharge.hash_tx) return { ok: false, message: "Cette recharge n’a pas de référence de paiement." };

  const settled = await settleRecharge(String(recharge.hash_tx), null);
  if (!settled) return { ok: false, message: "Recharge déjà traitée." };

  if (note) await supabaseAdmin.from("recharges").update({ note_admin: note }).eq("id", rechargeId);
  return { ok: true, message: `${settled.amount} FCFA crédités.` };
}

export async function refuseRecharge(rechargeId: string, note: string): Promise<Result> {
  const { data, error } = await supabaseAdmin
    .from("recharges")
    .update({ statut: "refuse", note_admin: note || null })
    .eq("id", rechargeId)
    .eq("statut", "en_attente")
    .select("id");
  if (error) throw error;
  return data && data.length > 0 ? { ok: true } : { ok: false, message: "Recharge déjà traitée." };
}

const orderRow = z.object({
  id: z.coerce.string(),
  user_email: z.string().nullable(),
  reseau: z.string().nullable(),
  service: z.string().nullable(),
  quantite: z.coerce.number(),
  lien: z.string().nullable(),
  commentaires: z.string().nullable(),
  prix_total: z.coerce.number(),
  statut: z.string(),
  progression: z.coerce.number().nullable(),
  note_admin: z.string().nullable(),
  note_client: z.string().nullable(),
  created_at: z.string(),
});

export type AdminOrder = z.infer<typeof orderRow>;

export async function listOrders(statuses: string[] | null): Promise<AdminOrder[]> {
  let query = supabaseAdmin
    .from("commandes")
    .select(
      "id, user_email, reseau, service, quantite, lien, commentaires, prix_total, statut, progression, note_admin, note_client, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(100);
  if (statuses) query = query.in("statut", statuses);

  const { data, error } = await query;
  if (error) throw error;
  return z.array(orderRow).parse(data ?? []);
}

const ORDER_ERRORS: Record<string, string> = {
  invalid_status: "Statut invalide.",
  order_not_found: "Commande introuvable.",
  already_refused: "Une commande refusée ne peut plus changer de statut.",
};

export async function updateOrder(
  orderId: string,
  status: string,
  progress: number,
  noteClient: string
): Promise<
  { ok: true; refunded: number; previousStatus: string } | { ok: false; message: string }
> {
  const { data, error } = await supabaseAdmin.rpc("admin_update_order", {
    p_order_id: orderId,
    p_status: status,
    p_progress: progress,
    p_note_client: noteClient,
  });

  if (error) {
    const code = Object.keys(ORDER_ERRORS).find((key) => error.message.includes(key));
    if (code) return { ok: false, message: ORDER_ERRORS[code] };
    throw error;
  }

  const row = Array.isArray(data) ? data[0] : data;
  return {
    ok: true,
    refunded: Number(row?.refunded ?? 0),
    previousStatus: String(row?.previous_status ?? ""),
  };
}

const userRow = z.object({
  id: z.string(),
  email: z.string().nullable(),
  full_name: z.string().nullable(),
  country: z.string().nullable(),
  balance: z.coerce.number().nullable(),
  points: z.coerce.number().nullable(),
  vip_tier_vu: z.string().nullable(),
  banni: z.boolean().nullable(),
  banni_raison: z.string().nullable(),
  est_revendeur: z.boolean().nullable(),
  created_at: z.string().nullable(),
});

export type AdminUser = z.infer<typeof userRow>;

const USER_COLUMNS =
  "id, email, full_name, country, balance, points, vip_tier_vu, banni, banni_raison, est_revendeur, created_at";

export async function searchUsers(query: string): Promise<AdminUser[]> {
  const term = query.replace(/[%,()]/g, "").trim();
  let request = supabaseAdmin.from("profiles").select(USER_COLUMNS).order("created_at", { ascending: false }).limit(30);
  if (term) request = request.or(`email.ilike.%${term}%,full_name.ilike.%${term}%`);

  const { data, error } = await request;
  if (error) throw error;
  return z.array(userRow).parse(data ?? []);
}

export async function getUserDetail(userId: string) {
  const [profile, orders, recharges] = await Promise.all([
    supabaseAdmin.from("profiles").select(USER_COLUMNS).eq("id", userId).maybeSingle(),
    supabaseAdmin
      .from("commandes")
      .select("id, service, prix_total, statut, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5),
    supabaseAdmin
      .from("recharges")
      .select("id, montant_fcfa, statut, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  if (!profile.data) return null;
  return {
    user: userRow.parse(profile.data),
    orders: orders.data ?? [],
    recharges: recharges.data ?? [],
  };
}

const BALANCE_ERRORS: Record<string, string> = {
  invalid_amount: "Montant invalide.",
  reason_required: "Indique un motif (3 caractères minimum).",
  negative_balance: "Le solde ne peut pas devenir négatif.",
  profile_not_found: "Compte introuvable.",
};

export async function adjustBalance(
  adminId: string,
  userId: string,
  delta: number,
  reason: string
): Promise<{ ok: true; balance: number } | { ok: false; message: string }> {
  const { data, error } = await supabaseAdmin.rpc("admin_adjust_balance", {
    p_user_id: userId,
    p_delta: delta,
    p_reason: reason,
    p_admin: adminId,
  });

  if (error) {
    const code = Object.keys(BALANCE_ERRORS).find((key) => error.message.includes(key));
    if (code) return { ok: false, message: BALANCE_ERRORS[code] };
    throw error;
  }
  return { ok: true, balance: Number(data ?? 0) };
}

export async function setBan(userId: string, banned: boolean, reason: string) {
  const { error } = await supabaseAdmin
    .from("profiles")
    .update({
      banni: banned,
      banni_raison: banned ? reason || null : null,
      banni_le: banned ? new Date().toISOString() : null,
    })
    .eq("id", userId);
  if (error) throw error;
}

const adminTicketRow = z.object({
  id: z.coerce.string(),
  user_email: z.string().nullable(),
  sujet: z.string(),
  statut: z.string(),
  updated_at: z.string().nullable(),
});

export type AdminTicket = z.infer<typeof adminTicketRow>;

export async function listAllTickets(status: string | null): Promise<AdminTicket[]> {
  let query = supabaseAdmin
    .from("tickets")
    .select("id, user_email, sujet, statut, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (status) query = query.eq("statut", status);

  const { data, error } = await query;
  if (error) throw error;
  return z.array(adminTicketRow).parse(data ?? []);
}

export async function getAnyTicket(ticketId: string): Promise<AdminTicket | null> {
  const { data, error } = await supabaseAdmin
    .from("tickets")
    .select("id, user_email, sujet, statut, updated_at")
    .eq("id", ticketId)
    .maybeSingle();
  if (error) throw error;
  return data ? adminTicketRow.parse(data) : null;
}

export async function addAdminReply(ticketId: string, message: string) {
  const { error } = await supabaseAdmin
    .from("ticket_messages")
    .insert({ ticket_id: ticketId, auteur: "admin", message });
  if (error) throw error;

  const { error: updateError } = await supabaseAdmin
    .from("tickets")
    .update({ statut: "repondu", updated_at: new Date().toISOString() })
    .eq("id", ticketId);
  if (updateError) throw updateError;
}

export async function setTicketStatus(ticketId: string, status: "ouvert" | "repondu" | "ferme") {
  const { error } = await supabaseAdmin
    .from("tickets")
    .update({ statut: status, updated_at: new Date().toISOString() })
    .eq("id", ticketId);
  if (error) throw error;
}
