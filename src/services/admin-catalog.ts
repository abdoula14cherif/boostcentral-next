import "server-only";
import { randomUUID } from "crypto";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { ProofInput, PromoInput, ServiceInput } from "@/lib/validation/admin-catalog";

type Failure = { ok: false; message: string };

const promoRow = z.object({
  id: z.coerce.string(),
  code: z.string(),
  bonus_pct: z.coerce.number(),
  actif: z.boolean().nullable(),
  max_utilisations: z.coerce.number().nullable(),
  utilisations_count: z.coerce.number().nullable(),
  date_expiration: z.string().nullable(),
});

export type AdminPromo = z.infer<typeof promoRow>;

export async function listPromos(): Promise<AdminPromo[]> {
  const { data, error } = await supabaseAdmin
    .from("promo_codes")
    .select("id, code, bonus_pct, actif, max_utilisations, utilisations_count, date_expiration")
    .order("id", { ascending: false })
    .limit(200);
  if (error) throw error;
  return z.array(promoRow).parse(data ?? []);
}

export async function createPromo(input: PromoInput): Promise<{ ok: true } | Failure> {
  const { error } = await supabaseAdmin.from("promo_codes").insert({
    code: input.code,
    bonus_pct: input.bonusPct / 100,
    actif: true,
    max_utilisations: input.maxUses,
    date_expiration: input.expiresAt ? new Date(`${input.expiresAt}T23:59:59Z`).toISOString() : null,
  });

  if (!error) return { ok: true };
  if (error.code === "23505") return { ok: false, message: "Ce code existe déjà." };
  throw error;
}

export async function setPromoActive(id: string, active: boolean) {
  const { error } = await supabaseAdmin.from("promo_codes").update({ actif: active }).eq("id", id);
  if (error) throw error;
}

const serviceRow = z.object({
  id: z.coerce.string(),
  reseau: z.string(),
  categorie: z.string(),
  description: z.string().nullable().optional(),
  prix_fcfa: z.coerce.number(),
  min_qte: z.coerce.number(),
  max_qte: z.coerce.number(),
  boostci_service_id: z.union([z.string(), z.number()]).nullable().optional(),
  actif: z.boolean().nullable(),
});

export type AdminService = {
  id: string;
  network: string;
  name: string;
  description: string;
  pricePer1000: number;
  min: number;
  max: number;
  providerId: string;
  active: boolean;
};

export async function listServiceNetworks(): Promise<string[]> {
  const { data, error } = await supabaseAdmin.from("services").select("reseau").order("reseau").limit(5000);
  if (error) throw error;
  return [...new Set((data ?? []).map((row) => String(row.reseau)))];
}

export async function listAdminServices(network: string): Promise<AdminService[]> {
  const { data, error } = await supabaseAdmin
    .from("services")
    .select("*")
    .eq("reseau", network)
    .order("categorie");
  if (error) throw error;

  return z
    .array(serviceRow)
    .parse(data ?? [])
    .map((row) => ({
      id: row.id,
      network: row.reseau,
      name: row.categorie,
      description: row.description ?? "",
      pricePer1000: Math.round(row.prix_fcfa * 1000 * 100) / 100,
      min: row.min_qte,
      max: row.max_qte,
      providerId: row.boostci_service_id === null || row.boostci_service_id === undefined ? "" : String(row.boostci_service_id),
      active: Boolean(row.actif),
    }));
}

export async function updateService(input: ServiceInput) {
  const unitPrice = Math.round((input.pricePer1000 / 1000) * 1e6) / 1e6;
  const { error } = await supabaseAdmin
    .from("services")
    .update({
      prix_fcfa: unitPrice,
      min_qte: input.min,
      max_qte: input.max,
      description: input.description ?? "",
      boostci_service_id: input.providerId,
      actif: input.active,
    })
    .eq("id", input.serviceId);
  if (error) throw error;
}

const BUCKET = "preuves";
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function detectImage(bytes: Uint8Array): { ext: string; type: string } | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { ext: "png", type: "image/png" };
  }
  const riff = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  const webp = bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  return riff && webp ? { ext: "webp", type: "image/webp" } : null;
}

async function uploadImage(file: File, prefix: string): Promise<{ ok: true; url: string; path: string } | Failure> {
  if (file.size === 0) return { ok: false, message: "Image manquante." };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, message: "Image trop lourde (2 Mo maximum)." };

  const buffer = Buffer.from(await file.arrayBuffer());
  const kind = detectImage(buffer);
  if (!kind) return { ok: false, message: "Format non pris en charge (JPEG, PNG ou WebP)." };

  const path = `${prefix}${randomUUID().replace(/-/g, "")}.${kind.ext}`;
  const { error } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(path, buffer, { contentType: kind.type, upsert: false, cacheControl: "31536000" });
  if (error) throw error;

  return { ok: true, url: supabaseAdmin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl, path };
}

async function removeImages(paths: string[]) {
  if (paths.length > 0) await supabaseAdmin.storage.from(BUCKET).remove(paths);
}

export async function createProof(input: ProofInput, before: File, after: File): Promise<{ ok: true } | Failure> {
  const first = await uploadImage(before, "avant_");
  if (!first.ok) return first;

  const second = await uploadImage(after, "apres_");
  if (!second.ok) {
    await removeImages([first.path]);
    return second;
  }

  const { error } = await supabaseAdmin.from("preuves").insert({
    titre: input.title,
    description: input.description ?? "",
    reseau: input.network,
    image_avant: first.url,
    image_apres: second.url,
  });

  if (error) {
    await removeImages([first.path, second.path]);
    throw error;
  }
  return { ok: true };
}

export type AdminProof = {
  id: string;
  title: string;
  network: string | null;
  before: string;
  after: string;
};

export async function listProofs(): Promise<AdminProof[]> {
  const { data, error } = await supabaseAdmin
    .from("preuves")
    .select("id, titre, reseau, image_avant, image_apres, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: String(row.id),
    title: String(row.titre ?? ""),
    network: row.reseau ? String(row.reseau) : null,
    before: String(row.image_avant ?? ""),
    after: String(row.image_apres ?? ""),
  }));
}

function storagePath(url: string) {
  const marker = `/${BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : url.slice(index + marker.length).split("?")[0];
}

export async function deleteProof(id: string) {
  const { data } = await supabaseAdmin.from("preuves").select("image_avant, image_apres").eq("id", id).maybeSingle();
  const { error } = await supabaseAdmin.from("preuves").delete().eq("id", id);
  if (error) throw error;

  const paths = [data?.image_avant, data?.image_apres]
    .map((url) => (typeof url === "string" ? storagePath(url) : null))
    .filter((path): path is string => Boolean(path));
  await removeImages(paths);
}
