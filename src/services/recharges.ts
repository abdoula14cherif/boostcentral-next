import "server-only";
import { randomUUID } from "crypto";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

const settled = z.array(
  z.object({ recharge_id: z.string(), user_id: z.string(), amount: z.coerce.number() })
);

export type SettledRecharge = z.infer<typeof settled>[number];

export async function settleRecharge(
  invoiceReference: string,
  transactionReference: string | null
): Promise<SettledRecharge | null> {
  const { data, error } = await supabaseAdmin.rpc("settle_recharge", {
    p_invoice_reference: invoiceReference,
    p_transaction_reference: transactionReference,
  });
  if (error) throw error;
  return settled.parse(data ?? [])[0] ?? null;
}

type PendingRechargeInput = {
  userId: string;
  email: string;
  amount: number;
  promoCode?: string;
};

export async function createPendingRecharge(input: PendingRechargeInput): Promise<string> {
  const orderId = randomUUID();
  const { error } = await supabaseAdmin.from("recharges").insert({
    user_id: input.userId,
    user_email: input.email,
    montant_fcfa: input.amount,
    methode: "soleaspay",
    hash_tx: orderId,
    capture_url: null,
    statut: "en_attente",
    promo_code: input.promoCode ?? null,
  });
  if (error) throw error;
  return orderId;
}
