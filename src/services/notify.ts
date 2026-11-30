import "server-only";
import { LOW_BALANCE_THRESHOLD } from "@/lib/alerts";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import * as templates from "@/lib/mail/templates";
import { sendMail } from "@/lib/mail/transport";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { PlacedOrder } from "@/services/orders";

const siteUrl = () => env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

type Contact = { email: string; name: string };

const recent = new Map<string, number>();

function throttled(key: string, windowMs: number) {
  const now = Date.now();
  if (recent.size > 1000) {
    for (const [name, at] of recent) if (now - at > windowMs) recent.delete(name);
  }
  const previous = recent.get(key);
  if (previous && now - previous < windowMs) return true;
  recent.set(key, now);
  return false;
}

async function safely(label: string, task: () => Promise<void>) {
  try {
    await task();
  } catch (error) {
    logger.error("notify.failed", { label, message: error instanceof Error ? error.message : "unknown" });
  }
}

async function getContact(userId: string): Promise<Contact | null> {
  const { data } = await supabaseAdmin.from("profiles").select("email, full_name").eq("id", userId).maybeSingle();
  if (!data?.email) return null;

  const email = String(data.email);
  const first = data.full_name ? String(data.full_name).split(" ")[0] : "";
  return { email, name: first || email.split("@")[0] };
}

async function getOrder(orderId: string) {
  const { data } = await supabaseAdmin
    .from("commandes")
    .select("user_id, service, quantite, prix_total, lien")
    .eq("id", orderId)
    .maybeSingle();
  return data
    ? {
        userId: String(data.user_id),
        service: String(data.service ?? "Commande"),
        quantity: Number(data.quantite ?? 0),
        total: Number(data.prix_total ?? 0),
        link: String(data.lien ?? ""),
      }
    : null;
}

export function notifyOrderPlaced(userId: string, order: PlacedOrder) {
  return safely("order_placed", async () => {
    const [contact, row] = await Promise.all([getContact(userId), getOrder(order.id)]);
    if (!contact || !row) return;
    await sendMail({
      to: contact.email,
      ...templates.orderPlaced({
        name: contact.name,
        service: row.service,
        quantity: row.quantity,
        total: row.total,
        link: row.link,
        siteUrl: siteUrl(),
      }),
    });
  });
}

export function notifyAdminNewOrder(userId: string, order: PlacedOrder) {
  return safely("admin_new_order", async () => {
    const [contact, row] = await Promise.all([getContact(userId), getOrder(order.id)]);
    if (!contact || !row) return;
    await sendMail({
      to: env.ADMIN_EMAIL,
      ...templates.adminNewOrder({
        email: contact.email,
        service: row.service,
        quantity: row.quantity,
        total: row.total,
        link: row.link,
      }),
    });
  });
}

export function notifyOrderCompleted(orderId: string) {
  return safely("order_completed", async () => {
    const row = await getOrder(orderId);
    const contact = row ? await getContact(row.userId) : null;
    if (!row || !contact) return;
    await sendMail({
      to: contact.email,
      ...templates.orderCompleted({
        name: contact.name,
        service: row.service,
        quantity: row.quantity,
        siteUrl: siteUrl(),
      }),
    });
  });
}

export function notifyOrderRefunded(orderId: string, amount: number) {
  return safely("order_refunded", async () => {
    const row = await getOrder(orderId);
    const contact = row ? await getContact(row.userId) : null;
    if (!row || !contact) return;
    await sendMail({
      to: contact.email,
      ...templates.orderRefunded({ name: contact.name, service: row.service, amount, siteUrl: siteUrl() }),
    });
  });
}

export function notifyRechargeValidated(rechargeId: string) {
  return safely("recharge_validated", async () => {
    const { data: recharge } = await supabaseAdmin
      .from("recharges")
      .select("user_id, montant_fcfa")
      .eq("id", rechargeId)
      .maybeSingle();
    if (!recharge) return;

    const userId = String(recharge.user_id);
    const [contact, profile] = await Promise.all([
      getContact(userId),
      supabaseAdmin.from("profiles").select("balance").eq("id", userId).maybeSingle(),
    ]);

    await supabaseAdmin.from("profiles").update({ alerte_solde_envoyee: false }).eq("id", userId);
    if (!contact) return;

    await sendMail({
      to: contact.email,
      ...templates.rechargeValidated({
        name: contact.name,
        amount: Number(recharge.montant_fcfa ?? 0),
        balance: Number(profile.data?.balance ?? 0),
        siteUrl: siteUrl(),
      }),
    });
  });
}

export function notifyInsufficientBalance(userId: string) {
  return safely("insufficient_balance", async () => {
    if (throttled(`insufficient:${userId}`, 3_600_000)) return;

    const { data } = await supabaseAdmin.from("profiles").select("email, full_name, balance").eq("id", userId).maybeSingle();
    if (!data?.email) return;

    const email = String(data.email);
    const name = (data.full_name ? String(data.full_name).split(" ")[0] : "") || email.split("@")[0];
    await sendMail({
      to: email,
      ...templates.insufficientBalance({ name, balance: Number(data.balance ?? 0), siteUrl: siteUrl() }),
    });
  });
}

export function checkLowBalance(userId: string) {
  return safely("low_balance", async () => {
    const { data } = await supabaseAdmin
      .from("profiles")
      .select("email, full_name, balance, alerte_solde_envoyee")
      .eq("id", userId)
      .maybeSingle();
    if (!data?.email) return;

    const balance = Number(data.balance ?? 0);
    if (balance >= LOW_BALANCE_THRESHOLD || data.alerte_solde_envoyee) return;

    const email = String(data.email);
    const name = (data.full_name ? String(data.full_name).split(" ")[0] : "") || email.split("@")[0];
    const sent = await sendMail({ to: email, ...templates.lowBalance({ name, balance, siteUrl: siteUrl() }) });
    if (sent) await supabaseAdmin.from("profiles").update({ alerte_solde_envoyee: true }).eq("id", userId);
  });
}

export function notifyNewSignup(email: string, name: string, country: string) {
  return safely("new_signup", async () => {
    await sendMail({ to: env.ADMIN_EMAIL, ...templates.adminNewSignup({ email, name, country }) });
  });
}

export function notifyProviderLow(balance: number) {
  return safely("provider_low", async () => {
    if (throttled("provider-low", 6 * 3_600_000)) return;
    await sendMail({ to: env.ADMIN_EMAIL, ...templates.adminProviderLow({ balance }) });
  });
}
