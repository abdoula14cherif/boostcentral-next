import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import { ticketStatus } from "@/lib/ticket-status";
import { listAllTickets } from "@/services/admin";

export const metadata = { title: "Support" };

const TABS = [
  { key: "ouvert", label: "Ouverts" },
  { key: "repondu", label: "Répondus" },
  { key: "ferme", label: "Fermés" },
  { key: "tous", label: "Tous" },
];

export default async function AdminSupportPage({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const { statut } = await searchParams;
  const current = TABS.find((tab) => tab.key === statut) ?? TABS[0];
  const tickets = await listAllTickets(current.key === "tous" ? null : current.key);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Support</h1>

      <nav aria-label="Filtrer" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/support?statut=${tab.key}`}
            aria-current={tab.key === current.key ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              tab.key === current.key
                ? "border-nuit bg-nuit text-white"
                : "border-brume bg-white text-nuit/70 hover:border-nuit/40"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <section className="overflow-hidden rounded-2xl border border-brume bg-white">
        {tickets.length > 0 ? (
          <ul className="divide-y divide-brume">
            {tickets.map((ticket) => {
              const status = ticketStatus(ticket.statut);
              return (
                <li key={ticket.id}>
                  <Link
                    href={`/admin/support/${encodeURIComponent(ticket.id)}`}
                    className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-fond"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{ticket.sujet}</p>
                      <p className="truncate text-xs text-nuit/60">
                        {ticket.user_email ?? "?"}
                        {ticket.updated_at ? ` · ${formatDateTime(ticket.updated_at)}` : ""}
                      </p>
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
          <p className="px-5 py-8 text-center text-sm text-nuit/60">Aucun ticket dans cette catégorie.</p>
        )}
      </section>
    </div>
  );
}
