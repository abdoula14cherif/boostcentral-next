import "server-only";
import { z } from "zod";
import { INACTIVITY_DAYS } from "@/lib/alerts";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import * as templates from "@/lib/mail/templates";
import { mailConfigured, sendMail } from "@/lib/mail/transport";
import { oneClickUrl, unsubscribeUrl } from "@/lib/mail/unsubscribe";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type QueueKind = "newsletter" | "new_product" | "inactivity";

export type Recipient = { userId: string; email: string; name: string };

const CONCURRENCY = 4;
const INSERT_CHUNK = 500;
const PAGE_SIZE = 1000;

const queueRow = z.object({
  id: z.coerce.string(),
  kind: z.string(),
  to_email: z.string(),
  to_name: z.string().nullable(),
  subject: z.string().nullable(),
  payload: z.record(z.string(), z.unknown()).nullable(),
});

type QueueRow = z.infer<typeof queueRow>;

const siteUrl = () => env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

function toRecipient(row: { id: unknown; email: unknown; full_name: unknown }): Recipient {
  const email = String(row.email);
  const first = row.full_name ? String(row.full_name).split(" ")[0] : "";
  return { userId: String(row.id), email, name: first || email.split("@")[0] };
}

export async function listMarketingRecipients(): Promise<Recipient[]> {
  const recipients: Recipient[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabaseAdmin
      .from("profiles")
      .select("id, email, full_name")
      .eq("email_optout", false)
      .or("banni.is.null,banni.eq.false")
      .not("email", "is", null)
      .order("created_at", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;

    for (const row of data ?? []) recipients.push(toRecipient(row));
    if (!data || data.length < PAGE_SIZE) break;
  }

  return recipients;
}

export async function countMarketingRecipients(): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("email_optout", false)
    .or("banni.is.null,banni.eq.false")
    .not("email", "is", null);
  if (error) throw error;
  return count ?? 0;
}

export async function findRecipientByEmail(email: string): Promise<{ recipient: Recipient; optedOut: boolean } | null> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("id, email, full_name, email_optout")
    .ilike("email", email.trim())
    .maybeSingle();
  if (error) throw error;
  return data ? { recipient: toRecipient(data), optedOut: Boolean(data.email_optout) } : null;
}

export async function enqueue(
  kind: QueueKind,
  recipients: Recipient[],
  subject: string | null,
  payload: Record<string, unknown>
): Promise<number> {
  for (let i = 0; i < recipients.length; i += INSERT_CHUNK) {
    const rows = recipients.slice(i, i + INSERT_CHUNK).map((recipient) => ({
      kind,
      to_email: recipient.email,
      to_name: recipient.name,
      subject,
      payload: { ...payload, userId: recipient.userId },
    }));
    const { error } = await supabaseAdmin.from("email_queue").insert(rows);
    if (error) throw error;
  }
  return recipients.length;
}

export async function enqueueNewProduct(name: string, description: string, price: number, imageUrl: string | null) {
  const recipients = await listMarketingRecipients();
  return enqueue("new_product", recipients, null, { name, description, price, imageUrl });
}

export async function enqueueInactivity(): Promise<number> {
  const { data, error } = await supabaseAdmin.rpc("inactive_users", { p_days: INACTIVITY_DAYS, p_limit: 50 });
  if (error) throw error;

  const rows = (data ?? []) as { id: unknown; email: unknown; full_name: unknown }[];
  const recipients: Recipient[] = rows.map(toRecipient);
  if (recipients.length === 0) return 0;

  await enqueue("inactivity", recipients, null, {});
  const { error: updateError } = await supabaseAdmin
    .from("profiles")
    .update({ derniere_relance: new Date().toISOString() })
    .in("id", recipients.map((recipient) => recipient.userId));
  if (updateError) throw updateError;

  return recipients.length;
}

function buildMail(row: QueueRow) {
  const payload = row.payload ?? {};
  const userId = typeof payload.userId === "string" ? payload.userId : "";
  const name = row.to_name || row.to_email.split("@")[0];
  const unsubscribe = userId ? unsubscribeUrl(userId) : siteUrl();
  const str = (key: string) => (typeof payload[key] === "string" ? (payload[key] as string) : "");

  switch (row.kind) {
    case "newsletter":
      return templates.newsletter({
        name,
        subject: row.subject ?? "Boost Central",
        body: str("body"),
        siteUrl: siteUrl(),
        unsubscribeUrl: unsubscribe,
      });
    case "new_product":
      return templates.newProduct({
        name,
        product: str("name"),
        description: str("description"),
        price: Number(payload.price ?? 0),
        imageUrl: str("imageUrl") || null,
        siteUrl: siteUrl(),
        unsubscribeUrl: unsubscribe,
      });
    case "inactivity":
      return templates.inactivity({ name, siteUrl: siteUrl(), unsubscribeUrl: unsubscribe });
    default:
      return null;
  }
}

async function deliver(row: QueueRow): Promise<boolean> {
  const mail = buildMail(row);
  if (!mail) return false;

  const userId = row.payload && typeof row.payload.userId === "string" ? row.payload.userId : null;
  return sendMail({
    to: row.to_email,
    ...mail,
    headers: userId
      ? {
          "List-Unsubscribe": `<${oneClickUrl(userId)}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        }
      : undefined,
  });
}

export async function processQueue(limit: number): Promise<{ sent: number; failed: number; skipped: boolean }> {
  if (!mailConfigured) return { sent: 0, failed: 0, skipped: true };

  const { data, error } = await supabaseAdmin.rpc("claim_email_batch", { p_limit: limit });
  if (error) throw error;

  const rows = z.array(queueRow).parse(data ?? []);
  let sent = 0;
  let failed = 0;

  for (let i = 0; i < rows.length; i += CONCURRENCY) {
    await Promise.all(
      rows.slice(i, i + CONCURRENCY).map(async (row) => {
        const ok = await deliver(row);
        if (ok) sent += 1;
        else failed += 1;

        const { error: updateError } = await supabaseAdmin
          .from("email_queue")
          .update(
            ok
              ? { status: "sent", sent_at: new Date().toISOString(), error: null }
              : { status: "failed", error: "Envoi échoué" }
          )
          .eq("id", row.id);
        if (updateError) logger.error("email_queue.update_failed", { id: row.id, message: updateError.message });
      })
    );
  }

  logger.info("email_queue.processed", { sent, failed });
  return { sent, failed, skipped: false };
}

export async function getQueueStats() {
  const count = { count: "exact" as const, head: true };
  const [pending, sent, failed] = await Promise.all([
    supabaseAdmin.from("email_queue").select("id", count).in("status", ["pending", "sending"]),
    supabaseAdmin.from("email_queue").select("id", count).eq("status", "sent"),
    supabaseAdmin.from("email_queue").select("id", count).eq("status", "failed"),
  ]);
  return { pending: pending.count ?? 0, sent: sent.count ?? 0, failed: failed.count ?? 0 };
}

export async function retryFailed(): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from("email_queue")
    .update({ status: "pending", attempts: 0, error: null })
    .eq("status", "failed")
    .select("id");
  if (error) throw error;
  return data?.length ?? 0;
}

export async function listRecentFailures() {
  const { data, error } = await supabaseAdmin
    .from("email_queue")
    .select("id, kind, to_email, error, created_at")
    .eq("status", "failed")
    .order("id", { ascending: false })
    .limit(10);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    kind: String(row.kind),
    email: String(row.to_email),
    error: String(row.error ?? ""),
    createdAt: String(row.created_at),
  }));
}
