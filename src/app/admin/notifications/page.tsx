import { formatDateTime, formatInteger } from "@/lib/format";
import { mailConfigured } from "@/lib/mail/transport";
import { getQueueStats, listRecentFailures } from "@/services/email-queue";
import { QueueActions } from "./queue-actions";

export const metadata = { title: "Notifications" };
export const maxDuration = 60;

const KINDS: Record<string, string> = {
  newsletter: "Newsletter",
  new_product: "Nouveau produit",
  inactivity: "Relance",
};

export default async function AdminNotificationsPage() {
  const [stats, failures] = await Promise.all([getQueueStats(), listRecentFailures()]);

  const cards = [
    { label: "En attente", value: stats.pending, tone: "text-braise" },
    { label: "Envoyés", value: stats.sent, tone: "text-valide" },
    { label: "Échecs", value: stats.failed, tone: "text-red-700" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Notifications</h1>

      {!mailConfigured && (
        <p role="alert" className="rounded-2xl bg-amber-50 px-5 py-4 text-sm text-amber-900">
          L’envoi d’e-mails n’est pas configuré : ajoute SMTP_USER et SMTP_PASSWORD dans les variables d’environnement.
        </p>
      )}

      <dl className="grid grid-cols-3 divide-x divide-brume rounded-2xl border border-brume bg-white">
        {cards.map((card) => (
          <div key={card.label} className="px-4 py-4">
            <dt className="text-xs text-nuit/60">{card.label}</dt>
            <dd className={`mt-1 font-display text-2xl font-bold tabular-nums ${card.tone}`}>
              {formatInteger(card.value)}
            </dd>
          </div>
        ))}
      </dl>

      <section className="rounded-2xl border border-brume bg-white p-5">
        <h2 className="mb-1 font-semibold">File d’envoi</h2>
        <p className="mb-4 text-sm text-nuit/60">
          Les e-mails partent par lots. La tâche planifiée vide aussi la file chaque jour.
        </p>
        <QueueActions pending={stats.pending} failed={stats.failed} />
      </section>

      {failures.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-brume bg-white">
          <h2 className="border-b border-brume px-5 py-4 font-semibold">Derniers échecs</h2>
          <ul className="divide-y divide-brume">
            {failures.map((failure) => (
              <li key={failure.id} className="px-5 py-3.5">
                <p className="truncate text-sm font-medium">{failure.email}</p>
                <p className="text-xs text-nuit/60">
                  {KINDS[failure.kind] ?? failure.kind} · {formatDateTime(failure.createdAt)}
                  {failure.error ? ` · ${failure.error}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
