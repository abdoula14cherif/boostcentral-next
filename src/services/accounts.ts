import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function isBanned(userId: string): Promise<boolean> {
  const { data } = await supabaseAdmin.from("profiles").select("banni").eq("id", userId).maybeSingle();
  return Boolean(data?.banni);
}
