"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import * as templates from "@/lib/mail/templates";
import { mailConfigured, sendMail } from "@/lib/mail/transport";
import { requireAdmin } from "@/lib/security/admin";
import { audit } from "@/services/admin";
import {
  enqueue,
  findRecipientByEmail,
  listMarketingRecipients,
  processQueue,
  retryFailed,
} from "@/services/email-queue";

export type MailState = { error?: string; success?: string };

const newsletterSchema = z.object({
  mode: z.enum(["test", "one", "all"], { message: "Mode d’envoi invalide." }),
  subject: z.string().trim().min(3, "Sujet trop court.").max(120, "Sujet trop long (120 caractères maximum)."),
  body: z.string().trim().min(10, "Message trop court.").max(5000, "Message trop long (5 000 caractères maximum)."),
  email: z.string().trim().max(254),
});

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function sendNewsletterAction(_: MailState, formData: FormData): Promise<MailState> {
  const admin = await requireAdmin();

  if (!mailConfigured) return { error: "L’envoi d’e-mails n’est pas configuré (SMTP_USER et SMTP_PASSWORD)." };

  const parsed = newsletterSchema.safeParse({
    mode: text(formData, "mode"),
    subject: text(formData, "subject"),
    body: text(formData, "body"),
    email: text(formData, "email"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  const { mode, subject, body, email } = parsed.data;
  const siteUrl = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

  try {
    if (mode === "test") {
      const mail = templates.newsletter({ name: "toi", subject: `[Test] ${subject}`, body, siteUrl, unsubscribeUrl: siteUrl });
      const sent = await sendMail({ to: env.ADMIN_EMAIL, ...mail });
      return sent ? { success: `Test envoyé à ${env.ADMIN_EMAIL}.` } : { error: "Le test n’a pas pu être envoyé." };
    }

    if (mode === "one") {
      if (!z.string().email().safeParse(email).success) return { error: "Indique une adresse e-mail valide." };
      const found = await findRecipientByEmail(email);
      if (!found) return { error: "Aucun utilisateur avec cette adresse." };
      if (found.optedOut) return { error: "Cet utilisateur s’est désabonné des e-mails promotionnels." };

      await enqueue("newsletter", [found.recipient], subject, { body });
      after(() => processQueue(5));
      await audit(admin.id, "newsletter_one", found.recipient.userId, { subject });
      revalidatePath("/admin/notifications");
      return { success: "Message mis en file d’envoi." };
    }

    const recipients = await listMarketingRecipients();
    if (recipients.length === 0) return { error: "Aucun destinataire." };

    await enqueue("newsletter", recipients, subject, { body });
    after(() => processQueue(20));
    await audit(admin.id, "newsletter_all", "all", { subject, recipients: recipients.length });
    revalidatePath("/admin/notifications");
    return { success: `${recipients.length} e-mails mis en file d’envoi. Suis l’avancement dans Notifications.` };
  } catch (error) {
    logger.error("admin.newsletter_failed", { message: error instanceof Error ? error.message : "unknown" });
    return { error: "Envoi impossible. Réessaie." };
  }
}

export async function processQueueAction(): Promise<MailState> {
  const admin = await requireAdmin();

  try {
    const result = await processQueue(25);
    if (result.skipped) return { error: "L’envoi d’e-mails n’est pas configuré." };

    await audit(admin.id, "queue_process", "email_queue", { sent: result.sent, failed: result.failed });
    revalidatePath("/admin/notifications");
    return { success: `${result.sent} envoyés, ${result.failed} échecs.` };
  } catch (error) {
    logger.error("admin.queue_failed", { message: error instanceof Error ? error.message : "unknown" });
    return { error: "Traitement impossible." };
  }
}

export async function retryFailedAction(): Promise<MailState> {
  const admin = await requireAdmin();

  try {
    const count = await retryFailed();
    await audit(admin.id, "queue_retry", "email_queue", { count });
    revalidatePath("/admin/notifications");
    return { success: `${count} e-mails remis en file.` };
  } catch (error) {
    logger.error("admin.retry_failed", { message: error instanceof Error ? error.message : "unknown" });
    return { error: "Action impossible." };
  }
}
