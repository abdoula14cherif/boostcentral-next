import "server-only";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const NETWORK_PATTERN = /^[a-z0-9_-]{1,30}$/;

const serviceRow = z.object({
  id: z.coerce.string(),
  categorie: z.string(),
  description: z.string().nullable().optional(),
  prix_fcfa: z.coerce.number(),
  min_qte: z.coerce.number(),
  max_qte: z.coerce.number(),
  custom_comments: z.boolean().nullable().optional(),
});

export type NetworkService = {
  id: string;
  name: string;
  description: string;
  price: number;
  min: number;
  max: number;
  customComments: boolean;
};

export async function getNetworkServices(network: string): Promise<NetworkService[]> {
  const { data, error } = await supabaseAdmin
    .from("services")
    .select("*")
    .eq("actif", true)
    .gt("prix_fcfa", 0)
    .eq("reseau", network)
    .order("categorie");

  if (error) {
    logger.error("network_catalog.fetch_failed", { network, message: error.message });
    return [];
  }

  const parsed = z.array(serviceRow).safeParse(data ?? []);
  if (!parsed.success) return [];

  return parsed.data.map((item) => ({
    id: item.id,
    name: item.categorie,
    description: item.description ?? "",
    price: item.prix_fcfa,
    min: item.min_qte,
    max: item.max_qte,
    customComments: Boolean(item.custom_comments),
  }));
}
