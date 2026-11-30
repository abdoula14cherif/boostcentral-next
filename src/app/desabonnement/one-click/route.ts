import { verifyUnsubscribeToken } from "@/lib/mail/unsubscribe";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const userId = verifyUnsubscribeToken(new URL(req.url).searchParams.get("t") ?? "");
  if (!userId) return new Response("Lien invalide", { status: 400 });

  const { error } = await supabaseAdmin.from("profiles").update({ email_optout: true }).eq("id", userId);
  return new Response(null, { status: error ? 500 : 200 });
}
