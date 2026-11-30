"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { activationSchema, priceSchema, shopSchema } from "@/lib/validation/reseller";
import {
  activateReseller,
  removeResellerPrice,
  setResellerPrice,
  updateShop,
} from "@/services/reseller";

export type ResellerState = { error?: string; success?: string };

async function requireUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/dashboard/revendeur");
  return user.id;
}

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "unknown";
}

export async function activateResellerAction(_: ResellerState, formData: FormData): Promise<ResellerState> {
  const userId = await requireUserId();

  const limit = rateLimit(`reseller-activate:${userId}`, 5, 600_000);
  if (!limit.allowed) return { error: "Trop de tentatives. Réessaie dans quelques minutes." };

  const parsed = activationSchema.safeParse({ slug: text(formData, "slug"), model: text(formData, "model") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    const result = await activateReseller(userId, parsed.data.slug, parsed.data.model);
    if (!result.ok) return { error: result.message };
  } catch (error) {
    logger.error("reseller.activate_failed", { userId, message: messageOf(error) });
    return { error: "Activation impossible. Contacte le support." };
  }

  logger.info("reseller.activated", { userId, model: parsed.data.model });
  revalidatePath("/dashboard", "layout");
  return { success: "Bienvenue dans le programme revendeur !" };
}

export async function savePriceAction(_: ResellerState, formData: FormData): Promise<ResellerState> {
  const userId = await requireUserId();

  const limit = rateLimit(`reseller-price:${userId}`, 60, 60_000);
  if (!limit.allowed) return { error: "Trop de modifications. Patiente un instant." };

  const parsed = priceSchema.safeParse({ serviceId: text(formData, "serviceId"), price: text(formData, "price") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Valeurs invalides." };

  try {
    const result = await setResellerPrice(userId, parsed.data.serviceId, parsed.data.price);
    if (!result.ok) return { error: result.message };
  } catch (error) {
    logger.error("reseller.price_failed", { userId, message: messageOf(error) });
    return { error: "Impossible d’enregistrer le prix." };
  }

  revalidatePath("/dashboard/revendeur/prix");
  return { success: "Prix enregistré." };
}

export async function removePriceAction(formData: FormData): Promise<void> {
  const userId = await requireUserId();

  const parsed = priceSchema.shape.serviceId.safeParse(text(formData, "serviceId"));
  if (!parsed.success) return;

  try {
    await removeResellerPrice(userId, parsed.data);
  } catch (error) {
    logger.error("reseller.price_remove_failed", { userId, message: messageOf(error) });
  }
  revalidatePath("/dashboard/revendeur/prix");
}

export async function saveShopAction(_: ResellerState, formData: FormData): Promise<ResellerState> {
  const userId = await requireUserId();

  const parsed = shopSchema.safeParse({
    name: text(formData, "name"),
    slogan: text(formData, "slogan"),
    welcome: text(formData, "welcome"),
    about: text(formData, "about"),
    theme: text(formData, "theme"),
    whatsapp: text(formData, "whatsapp"),
    email: text(formData, "email"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    await updateShop(userId, parsed.data);
  } catch (error) {
    logger.error("reseller.shop_failed", { userId, message: messageOf(error) });
    return { error: "Impossible d’enregistrer ta boutique." };
  }

  revalidatePath("/dashboard/revendeur");
  return { success: "Boutique mise à jour." };
}
