import "server-only";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { supabaseAdmin } from "@/lib/supabase/admin";

const serviceSchema = z.object({
  id: z.coerce.string(),
  reseau: z.string(),
  categorie: z.string(),
  min_qte: z.coerce.number(),
  max_qte: z.coerce.number(),
  prix_fcfa: z.coerce.number(),
});

export type CatalogService = z.infer<typeof serviceSchema>;

export type NetworkSummary = {
  network: string;
  services: number;
  minPricePer1000: number;
};

export async function getPublicCatalog(): Promise<CatalogService[]> {
  const { data, error } = await supabaseAdmin
    .from("services")
    .select("id, reseau, categorie, min_qte, max_qte, prix_fcfa")
    .eq("actif", true)
    .gt("prix_fcfa", 0)
    .order("reseau")
    .order("categorie");

  if (error) {
    logger.error("catalog.fetch_failed", { message: error.message });
    return [];
  }

  const parsed = z.array(serviceSchema).safeParse(data ?? []);
  return parsed.success ? parsed.data : [];
}

export function summarizeNetworks(services: CatalogService[]): NetworkSummary[] {
  const byNetwork = new Map<string, CatalogService[]>();

  for (const service of services) {
    const list = byNetwork.get(service.reseau) ?? [];
    list.push(service);
    byNetwork.set(service.reseau, list);
  }

  return [...byNetwork].map(([network, list]) => ({
    network,
    services: list.length,
    minPricePer1000: Math.round(Math.min(...list.map((item) => item.prix_fcfa)) * 1000),
  }));
}
