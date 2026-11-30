import { z } from "zod";
import { MIN_WITHDRAWAL } from "@/lib/affiliate";

export const saleLinkSchema = z.object({
  productId: z.string().regex(/^[A-Za-z0-9-]{1,40}$/, "Produit invalide."),
  price: z.coerce.number().positive("Prix invalide.").max(10_000_000, "Prix trop élevé."),
});

export const withdrawalSchema = z.object({
  amount: z.coerce
    .number()
    .int("Montant invalide.")
    .min(MIN_WITHDRAWAL, `Montant minimum : ${MIN_WITHDRAWAL} FCFA.`)
    .max(10_000_000, "Montant trop élevé."),
  method: z.enum(["mtn", "orange"], { message: "Choisis un moyen de paiement." }),
  number: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s.-]/g, ""))
    .refine((value) => /^\+?[0-9]{8,15}$/.test(value), "Numéro invalide."),
  source: z.enum(["earnings", "balance"]),
});

export const purchaseSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]{3,12}$/, "Lien invalide."),
  email: z.string().trim().toLowerCase().max(254).email("Adresse email invalide."),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court.").max(80, "Nom trop long."),
  description: z
    .string()
    .trim()
    .max(1000, "Description trop longue.")
    .transform((value) => value || null),
  price: z.coerce.number().positive("Prix invalide.").max(10_000_000, "Prix trop élevé."),
  deliveryUrl: z
    .string()
    .trim()
    .max(2000)
    .refine((value) => value === "" || /^https?:\/\//i.test(value), "Lien de livraison invalide (http ou https).")
    .transform((value) => value || null),
  imageUrl: z
    .string()
    .trim()
    .max(2000)
    .refine((value) => value === "" || /^https:\/\//i.test(value), "L’image doit être en https.")
    .transform((value) => value || null),
});

export type ProductInput = z.infer<typeof productSchema>;
