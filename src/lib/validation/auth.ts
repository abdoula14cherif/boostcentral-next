import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Adresse email invalide.").max(254);

const password = z
  .string()
  .min(10, "Le mot de passe doit contenir au moins 10 caractères.")
  .max(128, "Mot de passe trop long.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128),
});

export const registerSchema = z.object({
  email,
  password,
  fullName: z.string().trim().min(2, "Nom trop court.").max(80, "Nom trop long."),
  country: z.string().trim().min(2, "Pays requis.").max(60),
  refCode: z
    .string()
    .trim()
    .max(32)
    .regex(/^[A-Za-z0-9_-]*$/, "Code de parrainage invalide.")
    .optional()
    .transform((value) => value || undefined),
});

export const forgotPasswordSchema = z.object({ email });

export const updatePasswordSchema = z
  .object({ password, confirm: z.string() })
  .refine((value) => value.password === value.confirm, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirm"],
  });
