"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { notifyNewSignup } from "@/services/notify";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { clientIp } from "@/lib/security/client-ip";
import { rateLimit } from "@/lib/security/rate-limit";
import { safeRedirectPath } from "@/lib/security/redirect";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  updatePasswordSchema,
} from "@/lib/validation/auth";

export type FormState = { error?: string; success?: string };

function field(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const ip = await clientIp();
  const limit = rateLimit(`login:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return { error: `Trop de tentatives. Réessaie dans ${limit.retryAfter} s.` };
  }

  const parsed = loginSchema.safeParse({
    email: field(formData, "email"),
    password: field(formData, "password"),
  });
  if (!parsed.success) return { error: "Email ou mot de passe incorrect." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    logger.warn("auth.login_failed", { ip });
    return { error: "Email ou mot de passe incorrect." };
  }

  redirect(safeRedirectPath(field(formData, "next")));
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const ip = await clientIp();
  const limit = rateLimit(`register:${ip}`, 5, 3_600_000);
  if (!limit.allowed) {
    return { error: "Trop d'inscriptions depuis cette adresse. Réessaie plus tard." };
  }

  const parsed = registerSchema.safeParse({
    email: field(formData, "email"),
    password: field(formData, "password"),
    fullName: field(formData, "fullName"),
    country: field(formData, "country"),
    refCode: field(formData, "refCode"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }

  const { email, password, fullName, country, refCode } = parsed.data;
  const rawReseller = field(formData, "reseller").trim().toLowerCase();
  const reseller = /^[a-z0-9][a-z0-9-]{1,30}$/.test(rawReseller) ? rawReseller : null;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/dashboard`,
      data: { full_name: fullName, country, ref_code: refCode ?? null, reseller_slug: reseller },
    },
  });

  if (error) {
    logger.warn("auth.register_failed", { ip, code: error.code });
    return { error: "Inscription impossible. Vérifie tes informations ou connecte-toi." };
  }

  after(() => notifyNewSignup(email, fullName, country));
  return { success: "Compte créé. Vérifie ta boîte mail pour confirmer ton adresse." };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const ip = await clientIp();
  const limit = rateLimit(`reset:${ip}`, 5, 3_600_000);
  if (!limit.allowed) {
    return { error: "Trop de demandes. Réessaie plus tard." };
  }

  const parsed = forgotPasswordSchema.safeParse({ email: field(formData, "email") });
  if (!parsed.success) return { error: "Adresse email invalide." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/auth/update-password`,
  });
  if (error) logger.warn("auth.reset_request_failed", { ip, code: error.code });

  return {
    success: "Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé.",
  };
}

export async function updatePassword(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = updatePasswordSchema.safeParse({
    password: field(formData, "password"),
    confirm: field(formData, "confirm"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Lien expiré. Demande un nouveau lien de réinitialisation." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    logger.warn("auth.password_update_failed", { code: error.code });
    return { error: "Impossible de mettre à jour le mot de passe." };
  }

  redirect("/dashboard");
}
