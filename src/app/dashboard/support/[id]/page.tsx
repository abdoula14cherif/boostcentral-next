import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDateTime } from "@/lib/format";
import { ticketStatus } from "@/lib/ticket-status";
import { ticketIdSchema } from "@/lib/validation/support";
import { getCurrentProfile } from "@/services/profile";
import { getTicket, getTicketMessages } from "@/services/support";
import { ReplyForm } from "./reply-form";

export const metadata = { title: "Ticket" };

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ticketIdSchema.safeParse(id).success) notFound();

  const profile = await getCurrentProfile();
  if (!profile) return null;

  const ticket = await getTicket(profile.id, id);
  if (!ticket) notFound();

  const messages = await getTicketMessages(ticket.id);
  const status = ticketStatus(ticket.statut);
  const closed = ticket.statut === "ferme";

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard/support"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-nuit/60 transition-colors hover:text-nuit"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Mes tickets
      </Link>

      <header className="flex items-start justify-between gap-3">
        <h1 className="font-display text-xl font-bold leading-snug tracking-tight">{ticket.sujet}</h1>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${status.pill}`}>{status.label}</span>
      </header>

      <ol className="flex flex-col gap-3">
        {messages.map((message, index) => {
          const fromClient = message.auteur === "client";
          return (
            <li
              key={`${message.created_at}-${index}`}
              className={`flex flex-col gap-1 ${fromClient ? "items-end" : "items-start"}`}
            >
              <p className="text-xs text-nuit/60">
                {fromClient ? "Toi" : "Support BoostCentral"} · {formatDateTime(message.created_at)}
              </p>
              <p
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  fromClient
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
        {closed ? (
          <p className="text-sm text-nuit/70">
            Ce ticket est fermé.{" "}
            <Link href="/dashboard/support" className="font-semibold text-cobalt">
              Ouvre un nouveau ticket
            </Link>{" "}
            si tu as encore besoin d’aide.
          </p>
        ) : (
          <ReplyForm ticketId={ticket.id} />
        )}
      </section>
    </div>
  );
}
