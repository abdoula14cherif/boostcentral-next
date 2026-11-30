export const RESELLER_ACTIVATION_PRICE = 3600;
export const DEFAULT_COMMISSION = 0.1;
export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{2,28}[a-z0-9]$/;

export const RESERVED_SLUGS = new Set([
  "admin", "api", "auth", "dashboard", "preuves", "conditions", "support",
  "www", "app", "boostcentral", "static", "r", "p", "b", "login", "register",
]);

export type ResellerModel = "marge" | "commission";

export const RESELLER_THEMES: Record<string, { label: string; primary: string; secondary: string }> = {
  bleu: { label: "Bleu", primary: "#0066FF", secondary: "#0047CC" },
  violet: { label: "Violet", primary: "#7C3AED", secondary: "#4C1D95" },
  vert: { label: "Vert", primary: "#059669", secondary: "#047857" },
  orange: { label: "Orange", primary: "#F97316", secondary: "#EA580C" },
  noir: { label: "Noir", primary: "#0F172A", secondary: "#1E293B" },
  rouge: { label: "Rouge", primary: "#DC2626", secondary: "#991B1B" },
};

export const MODEL_LABELS: Record<ResellerModel, string> = {
  marge: "Mes propres prix",
  commission: "Commission",
};
