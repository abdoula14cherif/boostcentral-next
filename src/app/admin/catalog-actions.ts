"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { requireAdmin } from "@/lib/security/admin";
import { proofSchema, promoSchema, serviceSchema } from "@/lib/validation/admin-catalog";
import { audit } from "@/services/admin";
import { createProof, createPromo, deleteProof, setPromoActive, updateService } from "@/services/admin-catalog";

export type CatalogState = { error?: string; success?: string };

const idSchema = z.string().regex(/^[A-Za-z0-9-]{1,40}$/);

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "unknown";
}

export async function createPromoAction(_: CatalogState, formData: FormData): Promise<CatalogState> {
  const admin = await requireAdmin();

  const parsed = promoSchema.safeParse({
    code: text(formData, "code"),
    bonusPct: text(formData, "bonusPct"),
    maxUses: text(formData, "maxUses"),
    expiresAt: text(formData, "expiresAt"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    const result = await createPromo(parsed.data);
    if (!result.ok) return { error: result.message };

    await audit(admin.id, "promo_create", parsed.data.code, { bonusPct: parsed.data.bonusPct });
    revalidatePath("/admin/promos");
    return { success: `Code ${parsed.data.code} créé.` };
  } catch (error) {
    logger.error("admin.promo_create_failed", { message: messageOf(error) });
    return { error: "Impossible de créer le code." };
  }
}

export async function togglePromoAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = idSchema.safeParse(text(formData, "id"));
  const active = text(formData, "active") === "true";
  if (!id.success) return;

  try {
    await setPromoActive(id.data, active);
    await audit(admin.id, active ? "promo_enable" : "promo_disable", id.data);
  } catch (error) {
    logger.error("admin.promo_toggle_failed", { message: messageOf(error) });
  }
  revalidatePath("/admin/promos");
}

export async function updateServiceAction(_: CatalogState, formData: FormData): Promise<CatalogState> {
  const admin = await requireAdmin();

  const parsed = serviceSchema.safeParse({
    serviceId: text(formData, "serviceId"),
    pricePer1000: text(formData, "pricePer1000"),
    min: text(formData, "min"),
    max: text(formData, "max"),
    description: text(formData, "description"),
    providerId: text(formData, "providerId"),
    active: text(formData, "active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    await updateService(parsed.data);
    await audit(admin.id, "service_update", String(parsed.data.serviceId), {
      pricePer1000: parsed.data.pricePer1000,
      active: parsed.data.active,
    });
    revalidatePath("/admin/services");
    revalidatePath("/");
    revalidatePath("/dashboard/reseaux", "layout");
    return { success: "Service mis à jour." };
  } catch (error) {
    logger.error("admin.service_update_failed", { message: messageOf(error) });
    return { error: "Mise à jour impossible. Vérifie l’identifiant fournisseur." };
  }
}

export async function createProofAction(_: CatalogState, formData: FormData): Promise<CatalogState> {
  const admin = await requireAdmin();

  const parsed = proofSchema.safeParse({
    title: text(formData, "title"),
    description: text(formData, "description"),
    network: text(formData, "network"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  const beforeFile = formData.get("before");
  const afterFile = formData.get("after");
  if (!(beforeFile instanceof File) || !(afterFile instanceof File)) {
    return { error: "Les deux images (avant et après) sont requises." };
  }

  try {
    const result = await createProof(parsed.data, beforeFile, afterFile);
    if (!result.ok) return { error: result.message };

    await audit(admin.id, "proof_create", parsed.data.title);
    revalidatePath("/admin/preuves");
    revalidatePath("/preuves");
    return { success: "Preuve publiée." };
  } catch (error) {
    logger.error("admin.proof_create_failed", { message: messageOf(error) });
    return { error: "Impossible de publier la preuve." };
  }
}

export async function deleteProofAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = idSchema.safeParse(text(formData, "id"));
  if (!id.success) return;

  try {
    await deleteProof(id.data);
    await audit(admin.id, "proof_delete", id.data);
  } catch (error) {
    logger.error("admin.proof_delete_failed", { message: messageOf(error) });
  }
  revalidatePath("/admin/preuves");
  revalidatePath("/preuves");
}
