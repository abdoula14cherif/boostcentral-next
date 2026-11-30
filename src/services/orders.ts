import "server-only";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { isBanned } from "@/services/accounts";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type PlacedOrder = {
  id: string;
  total: number;
  balance: number;
  providerServiceId: string | null;
  link: string;
  quantity: number;
  comments: string | null;
};

export type PlaceOrderInput = {
  userId: string;
  serviceId: number;
  link: string;
  quantity?: number;
  comments?: string;
  apiKeyId?: string;
};

export type PlaceOrderResult =
  | { ok: true; order: PlacedOrder }
  | { ok: false; code: string; message: string; status: number };

const FAILURES: Record<string, { message: string; status: number }> = {
  service_not_found: { message: "Ce service n’existe pas ou n’est plus disponible.", status: 400 },
  invalid_quantity: { message: "Quantité invalide.", status: 400 },
  quantity_out_of_range: { message: "Quantité hors des limites de ce service.", status: 400 },
  invalid_link: { message: "Le lien doit commencer par http:// ou https://.", status: 400 },
  comments_required: { message: "Ajoute au moins un commentaire (un par ligne).", status: 400 },
  insufficient_balance: { message: "Solde insuffisant.", status: 402 },
  daily_limit_exceeded: { message: "Limite de dépense journalière atteinte pour cette clé.", status: 402 },
  profile_not_found: { message: "Compte introuvable.", status: 404 },
  account_banned: { message: "Ce compte est suspendu. Contacte le support.", status: 403 },
};

const placedRow = z.object({
  order_id: z.string(),
  total_price: z.coerce.number(),
  new_balance: z.coerce.number(),
  provider_service_id: z.string().nullable(),
});

const quoteRow = z.object({
  unit: z.coerce.number(),
  total: z.coerce.number(),
  discount: z.coerce.number(),
});

function failure(code: string): PlaceOrderResult {
  const known = FAILURES[code];
  return known
    ? { ok: false, code, ...known }
    : { ok: false, code: "internal", message: "Impossible de passer la commande. Réessaie.", status: 500 };
}

function codeOf(message: string) {
  return Object.keys(FAILURES).find((code) => message.includes(code)) ?? "internal";
}

async function getOrderableService(serviceId: number) {
  const { data, error } = await supabaseAdmin
    .from("services")
    .select("*")
    .eq("id", serviceId)
    .eq("actif", true)
    .maybeSingle();
  if (error) throw error;
  return data ? { customComments: Boolean(data.custom_comments) } : null;
}

async function getDailyLimit(apiKeyId: string): Promise<number | null> {
  const { data } = await supabaseAdmin
    .from("api_credentials")
    .select("daily_spend_limit")
    .eq("id", apiKeyId)
    .maybeSingle();
  return data?.daily_spend_limit === null || data?.daily_spend_limit === undefined
    ? null
    : Number(data.daily_spend_limit);
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  try {
    if (await isBanned(input.userId)) return failure("account_banned");

    const service = await getOrderableService(input.serviceId);
    if (!service) return failure("service_not_found");

    let quantity = input.quantity ?? 0;
    let comments: string | null = null;

    if (service.customComments) {
      const lines = (input.comments ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.length === 0) return failure("comments_required");
      quantity = lines.length;
      comments = lines.join("\n");
    }

    if (!quantity) return failure("invalid_quantity");

    const dailyLimit = input.apiKeyId ? await getDailyLimit(input.apiKeyId) : null;

    const { data, error } = await supabaseAdmin.rpc("place_order", {
      p_user_id: input.userId,
      p_service_id: input.serviceId,
      p_link: input.link,
      p_quantity: quantity,
      p_comments: comments,
      p_api_key_id: input.apiKeyId ?? null,
      p_daily_limit: dailyLimit,
    });

    if (error) {
      const code = codeOf(error.message);
      if (code === "internal") logger.error("orders.place_failed", { userId: input.userId, message: error.message });
      return failure(code);
    }

    const row = placedRow.safeParse(Array.isArray(data) ? data[0] : data);
    if (!row.success) return failure("internal");

    return {
      ok: true,
      order: {
        id: row.data.order_id,
        total: row.data.total_price,
        balance: row.data.new_balance,
        providerServiceId: row.data.provider_service_id,
        link: input.link,
        quantity,
        comments,
      },
    };
  } catch (error) {
    logger.error("orders.place_exception", {
      userId: input.userId,
      message: error instanceof Error ? error.message : "unknown",
    });
    return failure("internal");
  }
}

export async function quoteOrder(userId: string, serviceId: number, quantity: number) {
  const { data, error } = await supabaseAdmin.rpc("quote_order", {
    p_user_id: userId,
    p_service_id: serviceId,
    p_quantity: quantity,
  });
  if (error) {
    logger.error("orders.quote_failed", { serviceId, message: error.message });
    return null;
  }

  const row = quoteRow.safeParse(Array.isArray(data) ? data[0] : data);
  return row.success ? row.data : null;
}
