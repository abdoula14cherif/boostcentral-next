import "server-only";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { supabaseAdmin } from "@/lib/supabase/admin";

const proofRow = z.object({
  id: z.coerce.string(),
  reseau: z.string().nullable(),
  titre: z.string().nullable(),
  description: z.string().nullable(),
  image_avant: z.string().nullable(),
  image_apres: z.string().nullable(),
});

export type Proof = {
  id: string;
  network: string | null;
  title: string;
  description: string;
  before: string;
  after: string;
};

const isSecureUrl = (value: string | null): value is string => Boolean(value && /^https:\/\//i.test(value));

export async function getPublicProofs(): Promise<Proof[]> {
  const { data, error } = await supabaseAdmin
    .from("preuves")
    .select("id, reseau, titre, description, image_avant, image_apres, created_at")
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) {
    logger.error("proofs.fetch_failed", { message: error.message });
    return [];
  }

  const parsed = z.array(proofRow).safeParse(data ?? []);
  if (!parsed.success) return [];

  return parsed.data.flatMap((row) =>
    isSecureUrl(row.image_avant) && isSecureUrl(row.image_apres)
      ? [
          {
            id: row.id,
            network: row.reseau,
            title: row.titre ?? "Résultat vérifié",
            description: row.description ?? "",
            before: row.image_avant,
            after: row.image_apres,
          },
        ]
      : []
  );
}
