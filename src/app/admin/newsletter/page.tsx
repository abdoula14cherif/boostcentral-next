import { countMarketingRecipients } from "@/services/email-queue";
import { NewsletterForm } from "./newsletter-form";

export const metadata = { title: "Newsletter" };

export default async function AdminNewsletterPage() {
  const recipients = await countMarketingRecipients();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Newsletter</h1>
        <p className="mt-1 text-sm leading-relaxed text-nuit/60">
          Chaque e-mail contient un lien de désabonnement. Les utilisateurs désabonnés et suspendus sont exclus
          automatiquement. Fais toujours un test avant d’envoyer à tous.
        </p>
      </div>
      <section className="rounded-2xl border border-brume bg-white p-5">
        <NewsletterForm recipients={recipients} />
      </section>
    </div>
  );
}
