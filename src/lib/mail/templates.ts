import { formatFcfa, formatInteger } from "@/lib/format";
import { renderEmail, type EmailContent } from "@/lib/mail/html";

export type Mail = { subject: string; html: string; text: string };

function build(subject: string, content: Omit<EmailContent, "title">): Mail {
  const { html, text } = renderEmail({ title: subject, ...content });
  return { subject, html, text };
}

const area = (siteUrl: string, path = "") => `${siteUrl}/dashboard${path}`;

export function orderPlaced(p: {
  name: string;
  service: string;
  quantity: number;
  total: number;
  link: string;
  siteUrl: string;
}) {
  return build("Ta commande est confirmée", {
    preheader: `${p.service} · ${formatFcfa(p.total)}`,
    heading: "Commande confirmée",
    paragraphs: [
      `Bonjour ${p.name}, ta commande a bien été enregistrée.`,
      `Service : ${p.service}\nQuantité : ${formatInteger(p.quantity)}\nMontant : ${formatFcfa(p.total)}\nLien : ${p.link}`,
      "Tu peux suivre son avancement depuis ton tableau de bord.",
    ],
    cta: { label: "Suivre ma commande", url: area(p.siteUrl, "/commandes") },
  });
}

export function orderCompleted(p: { name: string; service: string; quantity: number; siteUrl: string }) {
  return build("Ta commande est terminée", {
    preheader: `${p.service} : livraison terminée`,
    heading: "Commande terminée",
    paragraphs: [
      `Bonjour ${p.name}, ta commande « ${p.service} » (${formatInteger(p.quantity)}) est terminée.`,
      "Merci de ta confiance. Si quelque chose ne va pas, réponds-nous depuis la page Support.",
    ],
    cta: { label: "Voir mes commandes", url: area(p.siteUrl, "/commandes") },
  });
}

export function orderRefunded(p: { name: string; service: string; amount: number; siteUrl: string }) {
  return build("Ta commande a été remboursée", {
    preheader: `${formatFcfa(p.amount)} remboursés sur ton solde`,
    heading: "Commande remboursée",
    paragraphs: [
      `Bonjour ${p.name}, ta commande « ${p.service} » n’a pas pu être réalisée.`,
      `Nous avons remboursé ${formatFcfa(p.amount)} sur ton solde. Tu peux repasser commande à tout moment.`,
    ],
    cta: { label: "Voir mon solde", url: area(p.siteUrl) },
  });
}

export function rechargeValidated(p: { name: string; amount: number; balance: number; siteUrl: string }) {
  return build("Ta recharge est validée", {
    preheader: `${formatFcfa(p.amount)} ajoutés à ton solde`,
    heading: "Recharge validée",
    paragraphs: [
      `Bonjour ${p.name}, ta recharge de ${formatFcfa(p.amount)} a été validée.`,
      `Ton nouveau solde : ${formatFcfa(p.balance)}.`,
    ],
    cta: { label: "Passer une commande", url: area(p.siteUrl, "/reseaux") },
  });
}

export function insufficientBalance(p: { name: string; balance: number; siteUrl: string }) {
  return build("Solde insuffisant pour ta commande", {
    preheader: "Recharge ton compte pour finaliser ta commande",
    heading: "Solde insuffisant",
    paragraphs: [
      `Bonjour ${p.name}, ta commande n’a pas pu être passée : ton solde (${formatFcfa(p.balance)}) est insuffisant.`,
      "Recharge ton compte puis recommence : cela ne prend qu’un instant.",
    ],
    cta: { label: "Recharger mon solde", url: area(p.siteUrl, "/recharge") },
  });
}

export function lowBalance(p: { name: string; balance: number; siteUrl: string }) {
  return build("Ton solde est bas", {
    preheader: `Il te reste ${formatFcfa(p.balance)}`,
    heading: "Ton solde est bas",
    paragraphs: [
      `Bonjour ${p.name}, il te reste ${formatFcfa(p.balance)} sur ton compte.`,
      "Pense à recharger pour ne pas interrompre tes prochaines commandes.",
    ],
    cta: { label: "Recharger mon solde", url: area(p.siteUrl, "/recharge") },
  });
}

export function inactivity(p: { name: string; siteUrl: string; unsubscribeUrl: string }) {
  return build("Ça fait un moment…", {
    preheader: "De nouveaux services t’attendent sur BoostCentral",
    heading: "On ne t’a pas vu depuis un moment",
    paragraphs: [
      `Bonjour ${p.name}, de nouveaux services et de nouveaux tarifs t’attendent sur BoostCentral.`,
      "Reviens faire grandir tes réseaux : ton compte est prêt.",
    ],
    cta: { label: "Découvrir les services", url: area(p.siteUrl, "/reseaux") },
    unsubscribeUrl: p.unsubscribeUrl,
  });
}

export function newProduct(p: {
  name: string;
  product: string;
  description: string;
  price: number;
  imageUrl: string | null;
  siteUrl: string;
  unsubscribeUrl: string;
}) {
  return build(`Nouveau : ${p.product}`, {
    preheader: p.description || `${p.product} est disponible`,
    heading: `Nouveau produit : ${p.product}`,
    paragraphs: [
      `Bonjour ${p.name}, un nouveau produit vient d’arriver.`,
      ...(p.description ? [p.description] : []),
      `Prix plateforme : ${formatFcfa(p.price)}. Fixe ton prix, partage ton lien et gagne sur chaque vente.`,
    ],
    image: p.imageUrl ? { url: p.imageUrl, alt: p.product } : undefined,
    cta: { label: "Voir le produit", url: area(p.siteUrl, "/affiliation") },
    unsubscribeUrl: p.unsubscribeUrl,
  });
}

export function newsletter(p: { name: string; subject: string; body: string; siteUrl: string; unsubscribeUrl: string }) {
  const paragraphs = p.body
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  return build(p.subject, {
    preheader: paragraphs[0]?.slice(0, 120) ?? p.subject,
    heading: p.subject,
    paragraphs: [`Bonjour ${p.name},`, ...paragraphs],
    cta: { label: "Ouvrir BoostCentral", url: area(p.siteUrl) },
    unsubscribeUrl: p.unsubscribeUrl,
  });
}

export function adminNewSignup(p: { email: string; name: string; country: string }) {
  return build(`Nouvelle inscription : ${p.email}`, {
    preheader: "Un nouvel utilisateur vient de s’inscrire",
    heading: "Nouvelle inscription",
    paragraphs: [`Email : ${p.email}\nNom : ${p.name || "—"}\nPays : ${p.country || "—"}`],
  });
}

export function adminNewOrder(p: { email: string; service: string; quantity: number; total: number; link: string }) {
  return build(`Nouvelle commande : ${p.service}`, {
    preheader: `${formatFcfa(p.total)} · ${p.email}`,
    heading: "Nouvelle commande",
    paragraphs: [
      `Client : ${p.email}\nService : ${p.service}\nQuantité : ${formatInteger(p.quantity)}\nMontant : ${formatFcfa(p.total)}\nLien : ${p.link}`,
    ],
  });
}

export function adminProviderLow(p: { balance: number }) {
  return build(`Solde BoostCI bas (${p.balance.toFixed(2)} $)`, {
    preheader: "Recharge ton compte fournisseur",
    heading: "Solde BoostCI bas",
    paragraphs: [
      `Le solde BoostCI est de ${p.balance.toFixed(2)} $. Recharge-le : les nouvelles commandes ne partiront plus automatiquement.`,
    ],
  });
}
