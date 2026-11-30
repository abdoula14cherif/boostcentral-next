import { z } from "zod";

export const ticketSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, "Le sujet doit contenir au moins 3 caractères.")
    .max(120, "Sujet trop long (120 caractères maximum)."),
  message: z
    .string()
    .trim()
    .min(5, "Le message doit contenir au moins 5 caractères.")
    .max(2000, "Message trop long (2 000 caractères maximum)."),
});

export const replySchema = z.object({ message: ticketSchema.shape.message });

export const ticketIdSchema = z.string().regex(/^[A-Za-z0-9-]{1,40}$/);
