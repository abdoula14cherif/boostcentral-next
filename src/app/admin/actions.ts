"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { requireAdmin } from "@/lib/security/admin";
import { notifyOrderCompleted, notifyOrderRefunded, notifyRechargeValidated } from "@/services/notify";
import {
  addAdminReply,
  adjustBalance,
  audit,
  refuseRecharge,
  setBan,
  setTicketStatus,
  updateOrder,
  validateRecharge,
} from "@/services/admin";

export type AdminState = { error?: string; success?: string };

const idSchema = z.string().regex(/^[A-Za-z0-9-]{1,40}$/);
const uuidSchema = z.string().uuid();

const orderSchema = z.object({
  orderId: idSchema,
  status: z.enum(["en_attente", "en_cours", "termine", "refuse"]),
  progress: z.coerce.number().int().min(0).max(100),
  noteClient: z.string().trim().max(500),
});

const balanceSchema = z.object({
  userId: uuidSchema,
  delta: z.coerce
    .number()
    .refine((value) => Number.isFinite(value) && value !== 0 && Math.abs(value) <= 10_000_000, "Montant invalide."),
  reason: z.string().trim().min(3, "Indique un motif (3 caractères minimum).").max(200, "Motif trop long."),
});

const replySchema = z.object({
  ticketId: idSchema,
  message: z.string().trim().min(2, "Message trop court.").max(2000, "Message trop long."),
});

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "unknown";
}

export async function processRechargeAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = idSchema.safeParse(text(formData, "id"));
  const decision = text(formData, "decision");
  const note = text(formData, "note").trim().slice(0, 300);
  if (!id.success || (decision !== "valider" && decision !== "refuser")) return;

  try {
    const result =
      decision === "valider" ? await validateRecharge(id.data, note) : await refuseRecharge(id.data, note);
    await audit(admin.id, `recharge_${decision}`, id.data, { ok: result.ok, note });
    if (decision === "valider" && result.ok) after(() => notifyRechargeValidated(id.data));
  } catch (error) {
    logger.error("admin.recharge_failed", { id: id.data, decision, message: messageOf(error) });
  }

  revalidatePath("/admin/recharges");
  revalidatePath("/admin");
}

export async function updateOrderAction(_: AdminState, formData: FormData): Promise<AdminState> {
  const admin = await requireAdmin();

  const parsed = orderSchema.safeParse({
    orderId: text(formData, "orderId"),
    status: text(formData, "status"),
    progress: text(formData, "progress") || "0",
    noteClient: text(formData, "noteClient"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    const result = await updateOrder(
      parsed.data.orderId,
      parsed.data.status,
      parsed.data.progress,
      parsed.data.noteClient
    );
    if (!result.ok) return { error: result.message };

    await audit(admin.id, "order_update", String(parsed.data.orderId), {
      status: parsed.data.status,
      refunded: result.refunded,
    });
    const orderId = String(parsed.data.orderId);
    if (result.refunded > 0) after(() => notifyOrderRefunded(orderId, result.refunded));
    if (parsed.data.status === "termine" && result.previousStatus !== "termine") {
      after(() => notifyOrderCompleted(orderId));
    }
    revalidatePath("/admin/commandes");
    revalidatePath("/admin");
    return {
      success: result.refunded > 0 ? `Commande refusée, ${result.refunded} FCFA remboursés.` : "Commande mise à jour.",
    };
  } catch (error) {
    logger.error("admin.order_failed", { orderId: parsed.data.orderId, message: messageOf(error) });
    return { error: "Mise à jour impossible." };
  }
}

export async function adjustBalanceAction(_: AdminState, formData: FormData): Promise<AdminState> {
  const admin = await requireAdmin();

  const parsed = balanceSchema.safeParse({
    userId: text(formData, "userId"),
    delta: text(formData, "delta"),
    reason: text(formData, "reason"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    const result = await adjustBalance(admin.id, parsed.data.userId, parsed.data.delta, parsed.data.reason);
    if (!result.ok) return { error: result.message };
    revalidatePath(`/admin/utilisateurs/${parsed.data.userId}`);
    return { success: `Solde mis à jour : ${result.balance} FCFA.` };
  } catch (error) {
    logger.error("admin.balance_failed", { message: messageOf(error) });
    return { error: "Ajustement impossible." };
  }
}

export async function setBanAction(_: AdminState, formData: FormData): Promise<AdminState> {
  const admin = await requireAdmin();

  const userId = uuidSchema.safeParse(text(formData, "userId"));
  const banned = text(formData, "banned") === "true";
  const reason = text(formData, "reason").trim().slice(0, 200);
  if (!userId.success) return { error: "Compte introuvable." };

  try {
    await setBan(userId.data, banned, reason);
    await audit(admin.id, banned ? "user_ban" : "user_unban", userId.data, { reason });
    revalidatePath(`/admin/utilisateurs/${userId.data}`);
    return { success: banned ? "Compte suspendu." : "Compte réactivé." };
  } catch (error) {
    logger.error("admin.ban_failed", { message: messageOf(error) });
    return { error: "Action impossible." };
  }
}

export async function adminReplyAction(_: AdminState, formData: FormData): Promise<AdminState> {
  const admin = await requireAdmin();

  const parsed = replySchema.safeParse({ ticketId: text(formData, "ticketId"), message: text(formData, "message") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Message invalide." };

  try {
    await addAdminReply(parsed.data.ticketId, parsed.data.message);
    await audit(admin.id, "ticket_reply", parsed.data.ticketId);
    revalidatePath(`/admin/support/${parsed.data.ticketId}`);
    revalidatePath("/admin/support");
    return { success: "Réponse envoyée." };
  } catch (error) {
    logger.error("admin.reply_failed", { message: messageOf(error) });
    return { error: "Envoi impossible." };
  }
}

export async function setTicketStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = idSchema.safeParse(text(formData, "ticketId"));
  const status = text(formData, "status");
  if (!id.success || (status !== "ouvert" && status !== "ferme")) return;

  try {
    await setTicketStatus(id.data, status);
    await audit(admin.id, `ticket_${status}`, id.data);
  } catch (error) {
    logger.error("admin.ticket_status_failed", { message: messageOf(error) });
  }

  revalidatePath(`/admin/support/${id.data}`);
  revalidatePath("/admin/support");
  revalidatePath("/admin");
}
