export const TICKET_STATUSES: Record<string, { label: string; pill: string }> = {
  ouvert: { label: "Ouvert", pill: "bg-cobalt/10 text-cobalt" },
  repondu: { label: "Réponse reçue", pill: "bg-valide/10 text-valide" },
  ferme: { label: "Fermé", pill: "bg-brume text-nuit/70" },
};

export function ticketStatus(statut: string) {
  return TICKET_STATUSES[statut] ?? { label: statut, pill: "bg-brume text-nuit/70" };
}
