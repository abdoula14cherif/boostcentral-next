"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { formatFcfa } from "@/lib/format";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { orderInputSchema } from "@/lib/validation/order";
import { notifyInsufficientBalance } from "@/services/notify";
import { afterOrderPlaced } from "@/services/post-order";
import { placeOrder, quoteOrder } from "@/services/orders";

export type OrderState = { error?: string; success?: string; orderId?: string };

export type QuoteResult =
  | { ok: true; quantity: number; total: number; discountPct: number }
  | { ok: false; message: string };

async function requireUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/dashboard/reseaux");
  return user.id;
}

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function quoteAction(serviceId: number, quantity: number): Promise<QuoteResult> {
  const userId = await requireUserId();

  const limit = rateLimit(`quote:${userId}`, 60, 60_000);
  if (!limit.allowed) return { ok: false, message: "Trop de calculs. Patiente un instant." };

  if (!Number.isInteger(serviceId) || !Number.isInteger(quantity) || serviceId < 1 || quantity < 1) {
    return { ok: false, message: "Valeurs invalides." };
  }

  const quote = await quoteOrder(userId, serviceId, quantity);
  if (!quote) return { ok: false, message: "Prix indisponible." };

  return { ok: true, quantity, total: quote.total, discountPct: Math.round(quote.discount * 100) };
}

export async function placeOrderAction(_: OrderState, formData: FormData): Promise<OrderState> {
  const userId = await requireUserId();

  const limit = rateLimit(`order:${userId}`, 10, 60_000);
  if (!limit.allowed) return { error: "Trop de commandes en peu de temps. Patiente un instant." };

  const parsed = orderInputSchema.safeParse({
    serviceId: text(formData, "serviceId"),
    link: text(formData, "link"),
    quantity: text(formData, "quantity") || undefined,
    comments: text(formData, "comments") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  const result = await placeOrder({ userId, ...parsed.data });
  if (!result.ok) {
    if (result.code === "insufficient_balance") after(() => notifyInsufficientBalance(userId));
    return { error: result.message };
  }

  after(() => afterOrderPlaced(userId, result.order));
  logger.info("orders.placed", { userId, orderId: result.order.id, total: result.order.total });

  revalidatePath("/dashboard", "layout");
  return {
    success: `Commande passée : ${formatFcfa(result.order.total)} débités.`,
    orderId: result.order.id,
  };
}
