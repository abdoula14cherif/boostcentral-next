import "server-only";
import { z } from "zod";
import { MAX_KEYS_PER_USER } from "@/lib/api-limits";
import { generateApiKey } from "@/lib/api-keys";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { KeySettings } from "@/lib/validation/api-keys";

const keySchema = z.object({
  id: z.string(),
  name: z.string(),
  prefix: z.string(),
  status: z.enum(["active", "paused", "revoked"]),
  rate_limit_per_minute: z.coerce.number(),
  daily_spend_limit: z.coerce.number().nullable(),
  allowed_ips: z.array(z.string()).nullable(),
  total_requests: z.coerce.number(),
  last_used_at: z.string().nullable(),
  created_at: z.string(),
});

const usageSchema = z.array(z.object({ day: z.string(), requests: z.coerce.number() }));

export type ApiKey = z.infer<typeof keySchema>;
export type KeyStatus = ApiKey["status"];

export async function listApiKeys(userId: string): Promise<ApiKey[]> {
  const { data, error } = await supabaseAdmin
    .from("api_credentials")
    .select(
      "id, name, prefix, status, rate_limit_per_minute, daily_spend_limit, allowed_ips, total_requests, last_used_at, created_at"
    )
    .eq("user_id", userId)
    .neq("status", "revoked")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return z.array(keySchema).parse(data ?? []);
}

export async function getUsageByDay(userId: string, days: number) {
  const { data, error } = await supabaseAdmin.rpc("api_usage_by_day", {
    p_user_id: userId,
    p_days: days,
  });
  if (error) throw error;
  return usageSchema.parse(data ?? []);
}

export async function createApiKey(
  userId: string,
  settings: KeySettings
): Promise<{ key: string } | { error: string }> {
  const { count, error: countError } = await supabaseAdmin
    .from("api_credentials")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .neq("status", "revoked");
  if (countError) throw countError;

  if ((count ?? 0) >= MAX_KEYS_PER_USER) {
    return { error: `Tu peux avoir ${MAX_KEYS_PER_USER} clés au maximum. Révoque-en une pour en créer une autre.` };
  }

  const { key, hash, prefix } = generateApiKey();
  const { error } = await supabaseAdmin.from("api_credentials").insert({
    user_id: userId,
    name: settings.name,
    prefix,
    key_hash: hash,
    rate_limit_per_minute: settings.rateLimit,
    daily_spend_limit: settings.dailyLimit,
    allowed_ips: settings.allowedIps,
  });
  if (error) throw error;

  return { key };
}

export async function setApiKeyStatus(userId: string, keyId: string, status: KeyStatus) {
  const patch = status === "revoked" ? { status, revoked_at: new Date().toISOString() } : { status };
  const { error } = await supabaseAdmin
    .from("api_credentials")
    .update(patch)
    .eq("id", keyId)
    .eq("user_id", userId)
    .neq("status", "revoked");
  if (error) throw error;
}

export async function updateApiKeySettings(userId: string, keyId: string, settings: KeySettings) {
  const { error } = await supabaseAdmin
    .from("api_credentials")
    .update({
      name: settings.name,
      rate_limit_per_minute: settings.rateLimit,
      daily_spend_limit: settings.dailyLimit,
      allowed_ips: settings.allowedIps,
    })
    .eq("id", keyId)
    .eq("user_id", userId)
    .neq("status", "revoked");
  if (error) throw error;
}
