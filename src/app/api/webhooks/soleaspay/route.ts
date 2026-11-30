import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { verifyWebhookToken } from "@/lib/security/webhook";
import { settleRecharge } from "@/services/recharges";

const SUCCESS_STATUSES = new Set(["COMPLETED", "SUCCESS"]);

const payloadSchema = z.object({
  status: z.string(),
  invoice_reference: z.string().min(1),
  transaction_reference: z.string().optional(),
});

export async function POST(req: Request) {
  if (!env.SOLEASPAY_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "disabled" }, { status: 503 });
  }

  const raw = await req.text();

  const token = new URL(req.url).searchParams.get("token");
  if (!verifyWebhookToken(token, env.SOLEASPAY_WEBHOOK_SECRET)) {
    logger.warn("webhook.signature_rejected");
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  const { status, invoice_reference, transaction_reference } = parsed.data;
  if (!SUCCESS_STATUSES.has(status)) {
    return NextResponse.json({ received: true });
  }

  try {
    const settled = await settleRecharge(invoice_reference, transaction_reference ?? null);
    logger.info("webhook.recharge_settled", {
      invoice_reference,
      credited: settled !== null,
    });
    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error("webhook.settle_failed", {
      invoice_reference,
      message: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json({ error: "settlement_failed" }, { status: 500 });
  }
}
