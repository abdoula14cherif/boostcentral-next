import { isIP } from "node:net";
import { z } from "zod";
import { MAX_RATE_LIMIT_PER_MINUTE } from "@/lib/api-limits";

const allowedIps = z
  .string()
  .trim()
  .max(500)
  .transform((value) => value.split(/[\s,;]+/).filter(Boolean))
  .refine((list) => list.length <= 10, "10 adresses IP maximum.")
  .refine((list) => list.every((ip) => isIP(ip) !== 0), "Une des adresses IP est invalide.")
  .transform((list) => (list.length > 0 ? list : null));

const dailyLimit = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : Number(value)))
  .refine(
    (value) => value === null || (Number.isInteger(value) && value >= 0 && value <= 100_000_000),
    "Limite journalière invalide."
  );

export const keySettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(40, "Nom trop long (40 caractères maximum)."),
  rateLimit: z.coerce
    .number()
    .int("La limite par minute doit être un nombre entier.")
    .min(1, "Minimum 1 requête par minute.")
    .max(MAX_RATE_LIMIT_PER_MINUTE, `Maximum ${MAX_RATE_LIMIT_PER_MINUTE} requêtes par minute.`),
  dailyLimit,
  allowedIps,
});

export type KeySettings = z.infer<typeof keySettingsSchema>;
