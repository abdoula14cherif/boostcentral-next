import "server-only";
import { cache } from "react";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const profileSchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  full_name: z.string().nullable(),
  country: z.string().nullable(),
  balance: z.coerce.number(),
  points: z.coerce.number(),
  vip_tier_vu: z.string().nullable(),
  referral_code: z.string().nullable(),
  referral_count: z.coerce.number(),
});

export type Profile = z.infer<typeof profileSchema>;

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, country, balance, points, vip_tier_vu, referral_code, referral_count")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) return null;
  return profileSchema.parse(data);
});
