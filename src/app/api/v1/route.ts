import { NextResponse, after } from "next/server";
import { z } from "zod";
import { IP_GUARD_PER_MINUTE } from "@/lib/api-limits";
import { hashApiKey, isWellFormedKey } from "@/lib/api-keys";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { orderInputSchema } from "@/lib/validation/order";
import { getBalance, getOrderStatus, listServices } from "@/services/api-v1";
import { afterOrderPlaced } from "@/services/post-order";
import { placeOrder } from "@/services/orders";

const ACTIONS = ["balance", "services", "add", "status"] as const;
type Action = (typeof ACTIONS)[number];

const authorizationSchema = z.object({
  key_id: z.string().nullable(),
  owner_id: z.string().nullable(),
  outcome: z.string(),
  retry_after: z.coerce.number(),
});

function respond(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function fail(status: number, message: string, headers?: Record<string, string>) {
  return respond({ error: message }, status, headers);
}

function isAction(value: string): value is Action {
  return (ACTIONS as readonly string[]).includes(value);
}

function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

async function readParams(req: Request): Promise<Record<string, string>> {
  try {
    if ((req.headers.get("content-type") ?? "").includes("application/json")) {
      const body: unknown = await req.json();
      if (typeof body !== "object" || body === null) return {};
      return Object.fromEntries(
        Object.entries(body)
          .filter(([, value]) => typeof value === "string" || typeof value === "number")
          .map(([name, value]) => [name, String(value)])
      );
    }

    const form = await req.formData();
    const params: Record<string, string> = {};
    for (const [name, value] of form.entries()) {
      if (typeof value === "string") params[name] = value;
    }
    return params;
  } catch {
    return {};
  }
}

function extractKey(req: Request, params: Record<string, string>) {
  const authorization = req.headers.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) return authorization.slice(7).trim();
  return (req.headers.get("x-api-key") ?? params.key ?? "").trim();
}

const REJECTIONS: Record<string, { status: number; message: string }> = {
  invalid: { status: 401, message: "Clé API invalide." },
  paused: { status: 403, message: "Cette clé API est en pause." },
  revoked: { status: 403, message: "Cette clé API a été révoquée." },
  ip_denied: { status: 403, message: "Adresse IP non autorisée pour cette clé." },
  rate_limited: { status: 429, message: "Limite de requêtes atteinte pour cette clé." },
};

export async function POST(req: Request) {
  const ip = clientIp(req);
  const guard = rateLimit(`api-ip:${ip}`, IP_GUARD_PER_MINUTE, 60_000);
  if (!guard.allowed) {
    return fail(429, "Trop de requêtes.", { "Retry-After": String(guard.retryAfter) });
  }

  const params = await readParams(req);
  const key = extractKey(req, params);
  if (!key) return fail(401, "Clé API manquante.");
  if (!isWellFormedKey(key)) return fail(401, "Clé API invalide.");

  const action = (params.action ?? "").trim();
  if (!isAction(action)) {
    return fail(400, "Action invalide. Actions disponibles : balance, services, add, status.");
  }

  const { data, error } = await supabaseAdmin.rpc("api_authorize", {
    p_key_hash: hashApiKey(key),
    p_ip: ip,
    p_action: action,
  });
  if (error) {
    logger.error("api.authorize_failed", { message: error.message });
    return fail(500, "Erreur interne.");
  }

  const auth = authorizationSchema.safeParse(Array.isArray(data) ? data[0] : data);
  if (!auth.success) return fail(500, "Erreur interne.");

  const { key_id: keyId, owner_id: ownerId, outcome, retry_after: retryAfter } = auth.data;
  if (outcome !== "ok" || !ownerId || !keyId) {
    const rejection = REJECTIONS[outcome] ?? REJECTIONS.invalid;
    return fail(
      rejection.status,
      rejection.message,
      outcome === "rate_limited" ? { "Retry-After": String(retryAfter) } : undefined
    );
  }

  try {
    switch (action) {
      case "balance":
        return respond({ balance: await getBalance(ownerId), currency: "FCFA" });

      case "services":
        return respond(await listServices());

      case "status": {
        const orderId = (params.order ?? "").trim();
        if (!/^[A-Za-z0-9-]{1,40}$/.test(orderId)) return fail(400, "Paramètre order invalide.");
        const status = await getOrderStatus(ownerId, orderId);
        return status ? respond(status) : fail(404, "Commande introuvable.");
      }

      case "add": {
        const parsed = orderInputSchema.safeParse({
          serviceId: params.service,
          link: params.link,
          quantity: params.quantity || undefined,
          comments: params.comments || undefined,
        });
        if (!parsed.success) return fail(400, parsed.error.issues[0]?.message ?? "Paramètres invalides.");

        const result = await placeOrder({ userId: ownerId, apiKeyId: keyId, ...parsed.data });
        if (!result.ok) return fail(result.status, result.message);

        after(() => afterOrderPlaced(ownerId, result.order));
        const numericId = Number(result.order.id);
        return respond({ order: Number.isFinite(numericId) ? numericId : result.order.id });
      }
    }
  } catch (cause) {
    logger.error("api.action_failed", {
      action,
      message: cause instanceof Error ? cause.message : "unknown",
    });
    return fail(500, "Erreur interne.");
  }
}

export function GET() {
  return fail(405, "Méthode non autorisée. Utilise POST.", { Allow: "POST" });
}
