"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { requireAdmin } from "@/lib/security/admin";
import { productSchema } from "@/lib/validation/affiliate";
import { audit } from "@/services/admin";
import { enqueueNewProduct, processQueue } from "@/services/email-queue";
import {
  cancelSale,
  confirmSale,
  createProduct,
  processWithdrawal,
  setProductActive,
  updateProduct,
} from "@/services/admin-commerce";

export type CommerceState = { error?: string; success?: string };

const referenceSchema = z.string().regex(/^[0-9a-f-]{36}$/i);
const idSchema = z.string().regex(/^[A-Za-z0-9-]{1,40}$/);
const productIdSchema = z.string().regex(/^[A-Za-z0-9-]{1,40}$/);

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "unknown";
}

export async function processSaleAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const reference = referenceSchema.safeParse(text(formData, "reference"));
  const decision = text(formData, "decision");
  if (!reference.success || (decision !== "valider" && decision !== "annuler")) return;

  try {
    const result = decision === "valider" ? await confirmSale(reference.data) : await cancelSale(reference.data);
    await audit(admin.id, `sale_${decision}`, reference.data, { ok: result.ok });
  } catch (error) {
    logger.error("admin.sale_failed", { decision, message: messageOf(error) });
  }

  revalidatePath("/admin/ventes");
  revalidatePath("/admin");
}

export async function processWithdrawalAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = idSchema.safeParse(text(formData, "id"));
  const decision = text(formData, "decision");
  if (!id.success || (decision !== "valider" && decision !== "refuser")) return;

  try {
    const result = await processWithdrawal(id.data, decision);
    await audit(admin.id, `withdrawal_${decision}`, id.data, {
      ok: result.ok,
      refunded: result.ok ? result.refunded : 0,
    });
  } catch (error) {
    logger.error("admin.withdrawal_failed", { decision, message: messageOf(error) });
  }

  revalidatePath("/admin/retraits");
  revalidatePath("/admin");
}

function parseProduct(formData: FormData) {
  return productSchema.safeParse({
    name: text(formData, "name"),
    description: text(formData, "description"),
    price: text(formData, "price"),
    deliveryUrl: text(formData, "deliveryUrl"),
    imageUrl: text(formData, "imageUrl"),
  });
}

export async function createProductAction(_: CommerceState, formData: FormData): Promise<CommerceState> {
  const admin = await requireAdmin();

  const parsed = parseProduct(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    await createProduct(parsed.data);
    await audit(admin.id, "product_create", parsed.data.name);
    if (text(formData, "notify") === "on") {
      const queued = await enqueueNewProduct(
        parsed.data.name,
        parsed.data.description ?? "",
        parsed.data.price,
        parsed.data.imageUrl
      );
      after(() => processQueue(20));
      revalidatePath("/admin/notifications");
      return { success: `Produit ajouté. ${queued} e-mails mis en file d’envoi.` };
    }
    revalidatePath("/admin/produits");
    return { success: "Produit ajouté." };
  } catch (error) {
    logger.error("admin.product_create_failed", { message: messageOf(error) });
    return { error: "Impossible d’ajouter le produit." };
  }
}

export async function updateProductAction(_: CommerceState, formData: FormData): Promise<CommerceState> {
  const admin = await requireAdmin();

  const id = productIdSchema.safeParse(text(formData, "id"));
  const parsed = parseProduct(formData);
  if (!id.success) return { error: "Produit introuvable." };
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    await updateProduct(id.data, parsed.data);
    await audit(admin.id, "product_update", String(id.data));
    revalidatePath("/admin/produits");
    return { success: "Produit mis à jour." };
  } catch (error) {
    logger.error("admin.product_update_failed", { message: messageOf(error) });
    return { error: "Mise à jour impossible." };
  }
}

export async function toggleProductAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = productIdSchema.safeParse(text(formData, "id"));
  const active = text(formData, "active") === "true";
  if (!id.success) return;

  try {
    await setProductActive(id.data, active);
    await audit(admin.id, active ? "product_enable" : "product_disable", String(id.data));
  } catch (error) {
    logger.error("admin.product_toggle_failed", { message: messageOf(error) });
  }
  revalidatePath("/admin/produits");
}
