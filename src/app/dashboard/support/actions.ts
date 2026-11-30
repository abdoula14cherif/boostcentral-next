"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { replySchema, ticketIdSchema, ticketSchema } from "@/lib/validation/support";
import { addClientMessage, createTicket } from "@/services/support";

export type SupportState = { error?: string; success?: string };

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/auth/login?next=/dashboard/support");
  return { id: user.id, email: user.email };
}

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "unknown";
}

export async function createTicketAction(_: SupportState, formData: FormData): Promise<SupportState> {
  const user = await requireUser();

  const limit = rateLimit(`ticket:${user.id}`, 5, 3_600_000);
  if (!limit.allowed) return { error: "Trop de tickets créés. Réessaie plus tard." };

  const parsed = ticketSchema.safeParse({
    subject: text(formData, "subject"),
    message: text(formData, "message"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  let ticketId: string;
  try {
    const result = await createTicket(user.id, user.email, parsed.data.subject, parsed.data.message);
    if ("error" in result) return { error: result.error };
    ticketId = result.id;
  } catch (error) {
    logger.error("support.ticket_create_failed", { userId: user.id, message: messageOf(error) });
    return { error: "Impossible d’envoyer ton ticket. Réessaie." };
  }

  logger.info("support.ticket_created", { userId: user.id, ticketId });
  revalidatePath("/dashboard/support");
  redirect(`/dashboard/support/${ticketId}`);
}

export async function replyAction(_: SupportState, formData: FormData): Promise<SupportState> {
  const user = await requireUser();

  const limit = rateLimit(`ticket-reply:${user.id}`, 20, 600_000);
  if (!limit.allowed) return { error: "Trop de messages envoyés. Patiente un instant." };

  const id = ticketIdSchema.safeParse(text(formData, "id"));
  const parsed = replySchema.safeParse({ message: text(formData, "message") });
  if (!id.success) return { error: "Ticket introuvable." };
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Message invalide." };

  try {
    const result = await addClientMessage(user.id, id.data, parsed.data.message);
    if ("error" in result) return { error: result.error };
  } catch (error) {
    logger.error("support.reply_failed", { userId: user.id, message: messageOf(error) });
    return { error: "Impossible d’envoyer ton message. Réessaie." };
  }

  revalidatePath(`/dashboard/support/${id.data}`);
  revalidatePath("/dashboard/support");
  return { success: "Message envoyé." };
}
