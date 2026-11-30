export const ORDER_STATUSES: Record<string, { label: string; pill: string }> = {
  en_attente: { label: "En attente", pill: "bg-brume text-nuit/70" },
  en_cours: { label: "En cours", pill: "bg-cobalt/10 text-cobalt" },
  envoye: { label: "Envoyée", pill: "bg-cobalt/10 text-cobalt" },
  termine: { label: "Terminée", pill: "bg-valide/10 text-valide" },
  refuse: { label: "Refusée", pill: "bg-red-50 text-red-700" },
  echec: { label: "Échec", pill: "bg-red-50 text-red-700" },
};

export const FAILED_STATUSES: string[] = ["refuse", "echec"];

export function orderStatus(statut: string) {
  return ORDER_STATUSES[statut] ?? { label: statut, pill: "bg-brume text-nuit/70" };
}
