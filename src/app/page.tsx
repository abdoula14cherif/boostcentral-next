import Link from "next/link";
import { PriceSimulator } from "@/components/landing/price-simulator";
import { Logo } from "@/components/logo";
import { NetworkIcon, networkLabel } from "@/components/network-icon";
import { formatFcfa } from "@/lib/format";
import { getPublicCatalog, summarizeNetworks } from "@/services/catalog";

export const revalidate = 300;

const STEPS = [
  {
    title: "Crée ton compte",
    text: "Une adresse email et un mot de passe suffisent.",
  },
  {
    title: "Recharge ton solde",
    text: "Ajoute des FCFA par Mobile Money. Ton solde est crédité dès que le paiement est validé.",
  },
  {
    title: "Passe ta commande",
    text: "Colle le lien de ton profil ou de ta publication, choisis la quantité et suis l’avancement depuis ton tableau de bord.",
  },
];

export default async function HomePage() {
  const services = await getPublicCatalog();
  const networks = summarizeNetworks(services);
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link href="/" aria-label="BoostCentral, accueil">
          <Logo />
        </Link>
        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link
            href="/auth/login"
            className="rounded-lg px-3 py-2 text-nuit/70 transition-colors hover:text-nuit"
          >
            Se connecter
          </Link>
          <Link
            href="/auth/register"
            className="rounded-lg bg-nuit px-4 py-2 text-white transition-colors hover:bg-nuit/85"
          >
            Créer un compte
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-20 pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pt-16">
          <div className="max-w-xl">
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Fais grandir tes réseaux sociaux, paie en FCFA.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-nuit/70">
              Abonnés, vues, likes : choisis un réseau et une quantité, tu vois le prix avant
              même de créer ton compte.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/auth/register"
                className="rounded-lg bg-nuit px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-nuit/85"
              >
                Créer un compte
              </Link>
              <Link
                href="#tarifs"
                className="text-sm font-medium underline decoration-nuit/30 underline-offset-4 transition-colors hover:decoration-nuit"
              >
                Voir les tarifs par réseau
              </Link>
            </div>
          </div>
          {services.length > 0 && <PriceSimulator services={services} />}
        </section>

        {networks.length > 0 && (
          <section id="tarifs" className="border-t border-brume">
            <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight">
                  Les tarifs, réseau par réseau
                </h2>
                <p className="mt-3 max-w-sm leading-relaxed text-nuit/70">
                  Prix de base pour 1 000 unités. Les remises VIP et de volume sont calculées au
                  moment de la commande.
                </p>
              </div>
              <ul className="divide-y divide-brume border-y border-brume">
                {networks.map((item) => (
                  <li key={item.network} className="flex items-center gap-4 py-4">
                    <NetworkIcon network={item.network} className="size-6 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{networkLabel(item.network)}</p>
                      <p className="text-sm text-nuit/60">
                        {item.services} service{item.services > 1 ? "s" : ""}
                      </p>
                    </div>
                    <p className="text-right text-sm text-nuit/70">
                      dès{" "}
                      <span className="font-display text-lg font-semibold text-nuit">
                        {formatFcfa(item.minPricePer1000)}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="border-t border-brume bg-white">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="font-display text-3xl font-bold tracking-tight">Comment ça marche</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="font-display text-3xl font-bold leading-none text-cobalt">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-nuit/70">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-nuit text-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-tight">
                Revends sous ta propre boutique
              </h2>
              <p className="mt-3 leading-relaxed text-white/75">
                Ouvre ta boutique en ligne, fixe tes prix et garde ta marge sur chaque commande de
                tes clients.
              </p>
            </div>
            <Link
              href="/auth/register"
              className="self-start rounded-lg bg-white px-5 py-3 text-sm font-semibold text-nuit transition-colors hover:bg-white/90 md:self-auto"
            >
              Devenir revendeur
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-brume">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-nuit/70 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/conditions" className="hover:text-nuit">
              Conditions d’utilisation
            </Link>
            <Link href="/auth/login" className="hover:text-nuit">
              Connexion
            </Link>
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-nuit"
              >
                WhatsApp
              </a>
            )}
          </nav>
        </div>
      </footer>
    </>
  );
}
