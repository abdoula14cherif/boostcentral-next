import { z } from "zod";

export const MIN_RECHARGE_FCFA = 100;
export const MAX_RECHARGE_FCFA = 1_000_000;

export const rechargeSchema = z.object({
  amount: z.coerce
    .number()
    .int("Le montant doit être un nombre entier.")
    .min(MIN_RECHARGE_FCFA, `Montant minimum : ${MIN_RECHARGE_FCFA} FCFA.`)
    .max(MAX_RECHARGE_FCFA, `Montant maximum : ${MAX_RECHARGE_FCFA} FCFA.`),
  promoCode: z
    .string()
    .trim()
    .toUpperCase()
    .max(32)
    .regex(/^[A-Z0-9_-]*$/, "Code promo invalide.")
    .optional()
    .transform((value) => value || undefined),
});
