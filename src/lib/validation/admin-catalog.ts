import { z } from "zod";

export const promoSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,32}$/, "Code invalide : 3 à 32 caractères (lettres, chiffres, - et _)."),
  bonusPct: z.coerce.number().positive("Pourcentage invalide.").max(100, "100 % maximum."),
  maxUses: z
    .string()
    .trim()
    .transform((value) => (value === "" ? null : Number(value)))
    .refine((value) => value === null || (Number.isInteger(value) && value > 0), "Limite d’utilisations invalide."),
  expiresAt: z
    .string()
    .trim()
    .transform((value) => value || null)
    .refine((value) => value === null || !Number.isNaN(Date.parse(value)), "Date d’expiration invalide."),
});

export const serviceSchema = z
  .object({
    serviceId: z.coerce.number().int().positive("Service invalide."),
    pricePer1000: z.coerce.number().positive("Prix invalide.").max(100_000_000, "Prix trop élevé."),
    min: z.coerce.number().int("Minimum invalide.").min(1, "Minimum invalide."),
    max: z.coerce.number().int("Maximum invalide.").min(1, "Maximum invalide.").max(100_000_000, "Maximum trop élevé."),
    description: z
      .string()
      .trim()
      .max(500, "Description trop longue.")
      .transform((value) => value || null),
    providerId: z
      .string()
      .trim()
      .max(40, "Identifiant fournisseur trop long.")
      .transform((value) => value || null),
    active: z.boolean(),
  })
  .refine((value) => value.max >= value.min, {
    message: "Le maximum doit être supérieur ou égal au minimum.",
    path: ["max"],
  });

export const proofSchema = z.object({
  title: z.string().trim().min(3, "Titre trop court.").max(120, "Titre trop long."),
  description: z
    .string()
    .trim()
    .max(500, "Description trop longue.")
    .transform((value) => value || null),
  network: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_-]{0,30}$/, "Réseau invalide.")
    .transform((value) => value || null),
});

export type PromoInput = z.infer<typeof promoSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export type ProofInput = z.infer<typeof proofSchema>;
