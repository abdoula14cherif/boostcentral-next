import { z } from "zod";
import { RESELLER_THEMES, RESERVED_SLUGS, SLUG_PATTERN } from "@/lib/reseller";

export const activationSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(SLUG_PATTERN, "Identifiant invalide : 4 à 30 caractères, lettres minuscules, chiffres et tirets.")
    .refine((value) => !RESERVED_SLUGS.has(value), "Cet identifiant est réservé."),
  model: z.enum(["marge", "commission"], { message: "Choisis un modèle de gain." }),
});

export const priceSchema = z.object({
  serviceId: z.coerce.number().int().positive("Service invalide."),
  price: z.coerce
    .number()
    .positive("Prix invalide.")
    .max(10_000_000, "Prix trop élevé."),
});

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Texte trop long (${max} caractères maximum).`)
    .transform((value) => (value === "" ? null : value));

export const shopSchema = z.object({
  name: optional(60),
  slogan: optional(120),
  welcome: optional(300),
  about: optional(1500),
  theme: z.enum(Object.keys(RESELLER_THEMES) as [string, ...string[]], { message: "Thème invalide." }),
  whatsapp: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ]{0,20}$/, "Numéro WhatsApp invalide.")
    .transform((value) => (value === "" ? null : value.replace(/\s/g, ""))),
  email: z
    .string()
    .trim()
    .max(254)
    .refine((value) => value === "" || z.string().email().safeParse(value).success, "Adresse email invalide.")
    .transform((value) => (value === "" ? null : value.toLowerCase())),
});

export type ShopSettings = z.infer<typeof shopSchema>;
