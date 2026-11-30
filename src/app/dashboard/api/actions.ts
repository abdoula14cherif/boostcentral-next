"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { keySettingsSchema } from "@/lib/validation/api-keys";
import { createApiKey, setApiKeyStatus, updateApiKeySettings } from "@/services/api-keys";

export type ApiKeyState = { error?: string; success?: string; newKey?: string };

const uuid = z.string().uuid();

async function requireUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/dashboard/api");
  return user.id;
}

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function parseSettings(formData: FormData) {
  return keySettingsSchema.safeParse({
    name: text(formData, "name"),
    rateLimit: text(formData, "rateLimit"),
    dailyLimit: text(formData, "dailyLimit"),
    allowedIps: text(formData, "allowedIps"),
  });
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "unknown";
}

export async function createKeyAction(_: ApiKeyState, formData: FormData): Promise<ApiKeyState> {
  const userId = await requireUserId();

  const limit = rateLimit(`api-key-create:${userId}`, 10, 3_600_000);
  if (!limit.allowed) return { error: "Trop de créations de clés. Réessaie plus tard." };

  const parsed = parseSettings(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    const result = await createApiKey(userId, parsed.data);
    if ("error" in result) return { error: result.error };

    logger.info("api.key_created", { userId });
    revalidatePath("/dashboard/api");
    return { success: "Clé créée.", newKey: result.key };
  } catch (error) {
    logger.error("api.key_create_failed", { userId, message: messageOf(error) });
    return { error: "Impossible de créer la clé. Réessaie." };
  }
}

export async function updateKeyAction(_: ApiKeyState, formData: FormData): Promise<ApiKeyState> {
  const userId = await requireUserId();

  const id = uuid.safeParse(text(formData, "id"));
  if (!id.success) return { error: "Clé introuvable." };

  const parsed = parseSettings(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Données invalides." };

  try {
    await updateApiKeySettings(userId, id.data, parsed.data);
    logger.info("api.key_updated", { userId, keyId: id.data });
    revalidatePath("/dashboard/api");
    return { success: "Paramètres enregistrés." };
  } catch (error) {
    logger.error("api.key_update_failed", { userId, message: messageOf(error) });
    return { error: "Impossible d’enregistrer les paramètres." };
  }
}

export async function setKeyStatusAction(formData: FormData): Promise<void> {
  const userId = await requireUserId();

  const id = uuid.safeParse(text(formData, "id"));
  const status = text(formData, "status");
  if (!id.success || (status !== "active" && status !== "paused")) return;

  try {
    await setApiKeyStatus(userId, id.data, status);
    logger.info("api.key_status_changed", { userId, keyId: id.data, status });
  } catch (error) {
    logger.error("api.key_status_failed", { userId, message: messageOf(error) });
  }
  revalidatePath("/dashboard/api");
}

export async function revokeKeyAction(formData: FormData): Promise<void> {
  const userId = await requireUserId();

  const id = uuid.safeParse(text(formData, "id"));
  if (!id.success) return;

  try {
    await setApiKeyStatus(userId, id.data, "revoked");
    logger.info("api.key_revoked", { userId, keyId: id.data });
  } catch (error) {
    logger.error("api.key_revoke_failed", { userId, message: messageOf(error) });
  }
  revalidatePath("/dashboard/api");
}
