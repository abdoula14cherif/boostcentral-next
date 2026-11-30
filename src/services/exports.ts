import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

type Cell = string | number | boolean | null | undefined;
type Row = Record<string, unknown>;

const PAGE = 1000;
const MAX_ROWS = 20000;

function cell(value: Cell) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number" || typeof value === "boolean") return String(value);

  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function toCsv(headers: string[], rows: Cell[][]) {
  const lines = [headers, ...rows].map((line) => line.map(cell).join(";"));
  return `\uFEFF${lines.join("\r\n")}`;
}

async function fetchAll(table: string, columns: string): Promise<Row[]> {
  const rows: Row[] = [];

  for (let from = 0; from < MAX_ROWS; from += PAGE) {
    const { data, error } = await supabaseAdmin
      .from(table)
      .select(columns)
      .order("created_at", { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) throw error;

    const page = (data ?? []) as unknown as Row[];
    rows.push(...page);
    if (page.length < PAGE) break;
  }

  return rows;
}

const date = (value: unknown) => (value ? String(value).slice(0, 19).replace("T", " ") : "");
const text = (value: unknown) => (value === null || value === undefined ? "" : String(value));
const num = (value: unknown) => (value === null || value === undefined ? "" : Number(value));

export const EXPORT_TYPES = ["commandes", "recharges", "utilisateurs"] as const;
export type ExportType = (typeof EXPORT_TYPES)[number];

export async function buildExport(type: string): Promise<{ filename: string; body: string } | null> {
  if (type === "commandes") {
    const rows = await fetchAll(
      "commandes",
      "id, user_email, reseau, service, quantite, prix_unitaire, prix_total, lien, statut, progression, created_at"
    );
    return {
      filename: "commandes_boostcentral.csv",
      body: toCsv(
        ["ID", "Email client", "Réseau", "Service", "Quantité", "Prix unitaire", "Prix total", "Lien", "Statut", "Progression", "Date"],
        rows.map((r) => [
          text(r.id), text(r.user_email), text(r.reseau), text(r.service), num(r.quantite),
          num(r.prix_unitaire), num(r.prix_total), text(r.lien), text(r.statut), num(r.progression), date(r.created_at),
        ])
      ),
    };
  }

  if (type === "recharges") {
    const rows = await fetchAll("recharges", "id, user_email, montant_fcfa, methode, promo_code, statut, created_at");
    return {
      filename: "recharges_boostcentral.csv",
      body: toCsv(
        ["ID", "Email client", "Montant FCFA", "Méthode", "Code promo", "Statut", "Date"],
        rows.map((r) => [
          text(r.id), text(r.user_email), num(r.montant_fcfa), text(r.methode), text(r.promo_code), text(r.statut), date(r.created_at),
        ])
      ),
    };
  }

  if (type === "utilisateurs") {
    const rows = await fetchAll("profiles", "id, email, full_name, country, balance, est_revendeur, created_at");
    return {
      filename: "utilisateurs_boostcentral.csv",
      body: toCsv(
        ["ID", "Email", "Nom", "Pays", "Solde FCFA", "Revendeur", "Date d’inscription"],
        rows.map((r) => [
          text(r.id), text(r.email), text(r.full_name), text(r.country), num(r.balance), r.est_revendeur ? "Oui" : "Non", date(r.created_at),
        ])
      ),
    };
  }

  return null;
}
