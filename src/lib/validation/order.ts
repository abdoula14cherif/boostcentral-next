import { z } from "zod";

export const orderInputSchema = z.object({
  serviceId: z.coerce.number().int("Service invalide.").positive("Service invalide."),
  link: z
    .string()
    .trim()
    .min(8, "Lien invalide.")
    .max(2000, "Lien trop long.")
    .regex(/^https?:\/\//i, "Le lien doit commencer par http:// ou https://."),
  quantity: z.coerce.number().int("Quantité invalide.").positive("Quantité invalide.").optional(),
  comments: z.string().max(10000, "Commentaires trop longs.").optional(),
});
