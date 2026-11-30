import { ChevronRight, MessageCircle, Palette, ShoppingBag, Tag, Users } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { env } from "@/lib/env";
import { formatFcfa, formatInteger } from "@/lib/format";
import { MODEL_LABELS, RESELLER_ACTIVATION_PRICE } from "@/lib/reseller";
import { getCurrentProfile } from "@/services/profile";
import { getResellerProfile, getResellerStats } from "@/services/reseller";
import { ActivateForm } from "./activate-form";

export const metadata = { title: "Revendeur" };

const STEPS = [
  "Choisis ton modèle de gain et ton identifiant de boutique.",
  "Partage le lien de ta boutique à tes clients.",
  "Ils s’inscrivent depuis ton lien et commandent. Tes gains arrivent sur ton solde, commande après commande.",
];

export default async function ResellerPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const siteUrl = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const reseller = await getResellerProfile(profile.id);

  if (!reseller?.isReseller || !reseller.slug || !reseller.model) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Deviens revendeur</h1>
          <p className="mt-1 text-sm leading-relaxed text-nuit/60">
            Ouvre ta propre boutique en ligne et gagne de l’argent sur chaque commande de tes clients.
          </p>
        </div>

        <section aria-labelledby="how-title" className="rounded-2xl border border-brume bg-white p-5">
          <h2 id="how-title" className="font-semibold">
            Comment ça marche
          </h2>
          <ol className="mt-4 flex flex-col gap-4">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="font-display text-xl font-bold leading-none text-cobalt">{index + 1}</span>
                <p className="text-sm leading-relaxed text-nuit/80">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="activate-title" className="rounded-2xl border border-brume bg-white p-5">
          <h2 id="activate-title" className="font-semibold">
            Activer le mode revendeur
          </h2>
          <p className="mt-1 mb-5 text-sm text-nuit/60">
            Frais d’activation uniques : {formatFcfa(RESELLER_ACTIVATION_PRICE)}, débités de ton solde.
          </p>
          <ActivateForm siteUrl={siteUrl} price={RESELLER_ACTIVATION_PRICE} balance={profile.balance} />
        </section>
      </div>
    );
  }

  const stats = await getResellerStats(profile.id);
  const shopUrl = `${siteUrl}/r/${reseller.slug}`;
  const shareText = `Découvre ma boutique : ${shopUrl}`;
  const commission = Math.round(reseller.commissionPct * 100);

  const links = [
    ...(reseller.model === "marge"
      ? [{ href: "/dashboard/revendeur/prix", label: "Mes prix", hint: "Fixe tes prix de vente", icon: Tag }]
      : []),
    { href: "/dashboard/revendeur/clients", label: "Mes clients", hint: "Qui s’est inscrit via ta boutique", icon: Users },
    { href: "/dashboard/revendeur/commandes", label: "Commandes de mes clients", hint: "Et ton gain sur chacune", icon: ShoppingBag },
    { href: "/dashboard/revendeur/personnaliser", label: "Personnaliser ma boutique", hint: "Nom, couleurs, contact", icon: Palette },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Espace revendeur</h1>

      <section className="rounded-3xl bg-cobalt p-6 text-white sm:p-8">
        <p className="text-sm font-medium text-white/85">Le lien de ta boutique</p>
        <p className="mt-2 break-all rounded-xl bg-white/15 px-4 py-3 font-mono text-sm">{shopUrl}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <CopyButton value={shopUrl} label="Copier le lien" />
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#25d366] px-4 py-2.5 text-sm font-semibold text-nuit transition-opacity hover:opacity-90"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Partager
          </a>
          <Link
            href={`/r/${reseller.slug}`}
            className="rounded-lg border border-white/40 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
          >
            Voir ma boutique
          </Link>
        </div>
      </section>

      <dl className="grid grid-cols-3 divide-x divide-brume rounded-2xl border border-brume bg-white">
        <div className="px-4 py-4">
          <dt className="text-xs text-nuit/60">Gains</dt>
          <dd className="mt-1 truncate font-display text-xl font-bold tabular-nums text-valide">
            {formatInteger(stats.gainsTotal)}
          </dd>
          <p className="text-[11px] text-nuit/60">FCFA</p>
        </div>
        <div className="px-4 py-4">
          <dt className="text-xs text-nuit/60">Clients</dt>
          <dd className="mt-1 font-display text-xl font-bold tabular-nums text-cobalt">
            {formatInteger(stats.clientCount)}
          </dd>
        </div>
        <div className="px-4 py-4">
          <dt className="text-xs text-nuit/60">Modèle</dt>
          <dd className="mt-1 text-sm font-semibold leading-tight">
            {MODEL_LABELS[reseller.model]}
            {reseller.model === "commission" && ` (${commission} %)`}
          </dd>
        </div>
      </dl>

      <ul className="divide-y divide-brume overflow-hidden rounded-2xl border border-brume bg-white">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link href={item.href} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-fond">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cobalt/10 text-cobalt">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{item.label}</p>
                  <p className="text-sm text-nuit/60">{item.hint}</p>
                </div>
                <ChevronRight className="size-5 shrink-0 text-nuit/40" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
