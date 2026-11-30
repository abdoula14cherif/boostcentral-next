import "server-only";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const MAX_OPEN_TICKETS = 10;

const ticketRow = z.object({
  id: z.coerce.string(),
  sujet: z.string(),
  statut: z.string(),
  updated_at: z.string().nullable(),
});

const messageRow = z.object({
  auteur: z.string(),
  message: z.string(),
  created_at: z.string(),
});

export type Ticket = z.infer<typeof ticketRow>;
export type TicketMessage = z.infer<typeof messageRow>;

export async function listTickets(userId: string): Promise<Ticket[]> {
  const { data, error } = await supabaseAdmin
    .from("tickets")
    .select("id, sujet, statut, updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  return z.array(ticketRow).parse(data ?? []);
}

export async function getTicket(userId: string, ticketId: string): Promise<Ticket | null> {
  const { data, error } = await supabaseAdmin
    .from("tickets")
    .select("id, sujet, statut, updated_at")
    .eq("id", ticketId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? ticketRow.parse(data) : null;
}

export async function getTicketMessages(ticketId: string): Promise<TicketMessage[]> {
  const { data, error } = await supabaseAdmin
    .from("ticket_messages")
    .select("auteur, message, created_at")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return z.array(messageRow).parse(data ?? []);
}

export async function createTicket(
  userId: string,
  email: string,
  subject: string,
  message: string
): Promise<{ id: string } | { error: string }> {
  const { count, error: countError } = await supabaseAdmin
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .neq("statut", "ferme");
  if (countError) throw countError;

  if ((count ?? 0) >= MAX_OPEN_TICKETS) {
    return { error: `Tu as déjà ${MAX_OPEN_TICKETS} tickets ouverts. Attends une réponse avant d’en créer un autre.` };
  }

  const { data: ticket, error } = await supabaseAdmin
    .from("tickets")
    .insert({ user_id: userId, user_email: email, sujet: subject, statut: "ouvert" })
    .select("id")
    .single();
  if (error) throw error;

  const ticketId = String(ticket.id);
  const { error: messageError } = await supabaseAdmin
    .from("ticket_messages")
    .insert({ ticket_id: ticketId, auteur: "client", message });

  if (messageError) {
    await supabaseAdmin.from("tickets").delete().eq("id", ticketId);
    throw messageError;
  }

  return { id: ticketId };
}

export async function addClientMessage(
  userId: string,
  ticketId: string,
  message: string
): Promise<{ ok: true } | { error: string }> {
  const ticket = await getTicket(userId, ticketId);
  if (!ticket) return { error: "Ticket introuvable." };
  if (ticket.statut === "ferme") return { error: "Ce ticket est fermé. Ouvres-en un nouveau si besoin." };

  const { error } = await supabaseAdmin
    .from("ticket_messages")
    .insert({ ticket_id: ticketId, auteur: "client", message });
  if (error) throw error;

  const { error: updateError } = await supabaseAdmin
    .from("tickets")
    .update({ statut: "ouvert", updated_at: new Date().toISOString() })
    .eq("id", ticketId)
    .eq("user_id", userId);
  if (updateError) throw updateError;

  return { ok: true };
}
