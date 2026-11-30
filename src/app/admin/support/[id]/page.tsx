import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDateTime } from "@/lib/format";
import { ticketStatus } from "@/lib/ticket-status";
import { ticketIdSchema } from "@/lib/validation/support";
import { getAnyTicket } from "@/services/admin";
import { getTicketMessages } from "@/services/support";
import { setTicketStatusAction } from "../../actions";
import { AdminReplyForm } from "./reply-form";

export const metadata = { title: "Ticket" };

export default async function AdminTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ticketIdSchema.safeParse(id).success) notFound();

  const ticket = await getAnyTicket(id);
  if (!ticket) notFound();

  const messages = await getTicketMessages(ticket.id);
  const status = ticketStatus(ticket.statut);
  const closed = ticket.statut === "ferme";

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/admin/support"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-nuit/60 transition-colors hover:text-nuit"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Tickets
      </Link>

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-bold leading-snug tracking-tight">{ticket.sujet}</h1>
          <p className="text-sm text-nuit/60">{ticket.user_email ?? "?"}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${status.pill}`}>{status.label}</span>
      </header>

      <ol className="flex flex-col gap-3">
        {messages.map((message, index) => {
          const fromAdmin = message.auteur === "admin";
          return (
            <li
              key={`${message.created_at}-${index}`}
              className={`flex flex-col gap-1 ${fromAdmin ? "items-end" : "items-start"}`}
            >
              <p className="text-xs text-nuit/60">
                {fromAdmin ? "Support" : "Client"} · {formatDateTime(message.created_at)}
              </p>
              <p
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  fromAdmin
                    ? "rounded-br-md bg-cobalt text-white"
                    : "rounded-bl-md border border-brume bg-white text-nuit"
                }`}
              >
                {message.message}
              </p>
            </li>
          );
        })}
      </ol>

      <section className="rounded-2xl border border-brume bg-white p-5">
        <AdminReplyForm ticketId={ticket.id} />
        <form action={setTicketStatusAction} className="mt-4 border-t border-brume pt-4">
          <input type="hidden" name="ticketId" value={ticket.id} />
          <input type="hidden" name="status" value={closed ? "ouvert" : "ferme"} />
          <button type="submit" className="text-sm font-semibold text-nuit/70 underline">
            {closed ? "Rouvrir le ticket" : "Fermer le ticket"}
          </button>
        </form>
      </section>
    </div>
  );
}
