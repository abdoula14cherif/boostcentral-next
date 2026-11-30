import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { NetworkIcon } from "@/components/network-icon";
import { formatDateTime } from "@/lib/format";
import { ticketStatus } from "@/lib/ticket-status";
import { getCurrentProfile } from "@/services/profile";
import { listTickets } from "@/services/support";
import { NewTicketForm } from "./new-ticket-form";

export const metadata = { title: "Support" };

export default async function SupportPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const tickets = await listTickets(profile.id);
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Support</h1>
        <p className="mt-1 text-sm text-nuit/60">Une question, un problème ? Écris-nous, nous te répondons ici.</p>
      </div>

      <section aria-labelledby="new-title" className="rounded-2xl border border-brume bg-white p-5">
        <h2 id="new-title" className="mb-4 font-semibold">
          Nouveau ticket
        </h2>
        <NewTicketForm />
      </section>

      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-2xl border border-brume bg-white px-5 py-3.5 text-sm font-semibold transition-colors hover:bg-fond"
        >
          <NetworkIcon network="whatsapp" className="size-5 text-[#25d366]" />
          Écrire sur WhatsApp
        </a>
      )}

      <section aria-labelledby="tickets-title" className="overflow-hidden rounded-2xl border border-brume bg-white">
        <h2 id="tickets-title" className="border-b border-brume px-5 py-4 font-semibold">
          Mes tickets
        </h2>
        {tickets.length > 0 ? (
          <ul className="divide-y divide-brume">
            {tickets.map((ticket) => {
              const status = ticketStatus(ticket.statut);
              return (
                <li key={ticket.id}>
                  <Link
                    href={`/dashboard/support/${encodeURIComponent(ticket.id)}`}
                    className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-fond"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{ticket.sujet}</p>
                      {ticket.updated_at && (
                        <p className="mt-0.5 text-xs text-nuit/60">{formatDateTime(ticket.updated_at)}</p>
                      )}
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${status.pill}`}>
                      {status.label}
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-nuit/40" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-6 text-sm text-nuit/60">Aucun ticket pour le moment.</p>
        )}
      </section>
    </div>
  );
}
