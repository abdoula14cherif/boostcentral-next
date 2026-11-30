import "server-only";
import { env } from "@/lib/env";

type ProviderResult = {
  order?: string | number;
  error?: string;
  balance?: string | number;
};

export const providerConfigured = Boolean(env.BOOSTCI_API_KEY);

async function call(payload: Record<string, string>): Promise<ProviderResult> {
  if (!env.BOOSTCI_API_KEY) return { error: "BOOSTCI non configuré" };

  try {
    const response = await fetch(env.BOOSTCI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ key: env.BOOSTCI_API_KEY, ...payload }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    const body: unknown = await response.json();
    return typeof body === "object" && body !== null ? (body as ProviderResult) : { error: "Réponse invalide" };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Erreur réseau" };
  }
}

export async function providerBalance(): Promise<number> {
  const result = await call({ action: "balance" });
  const value = Number(result.balance);
  return Number.isFinite(value) ? value : 0;
}

export function providerAdd(serviceId: string, link: string, quantity: number, comments: string | null) {
  return call({
    action: "add",
    service: serviceId,
    link,
    quantity: String(quantity),
    ...(comments ? { comments } : {}),
  });
}
