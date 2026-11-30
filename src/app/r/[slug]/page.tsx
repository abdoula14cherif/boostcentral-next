import Link from "next/link";
import { notFound } from "next/navigation";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatFcfa } from "@/lib/format";
import { RESELLER_THEMES, SLUG_PATTERN } from "@/lib/reseller";
import { getPublicShop } from "@/services/reseller";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const shop = SLUG_PATTERN.test(slug) ? await getPublicShop(slug) : null;
  return { title: shop?.shop.name || `Boutique ${slug}` };
}

export default async function ShopPage({ params }: Props) {
  const { slug } = await params;
  if (!SLUG_PATTERN.test(slug)) notFound();

  const data = await getPublicShop(slug);
  if (!data) notFound();

  const { shop, groups } = data;
  const theme = RESELLER_THEMES[shop.theme] ?? RESELLER_THEMES.bleu;
  const name = shop.name || `Boutique ${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
  const whatsapp = shop.whatsapp.replace(/\D/g, "");
  const registerHref = `/auth/register?r=${encodeURIComponent(slug)}`;

  return (
    <>
      <header
        className="text-white"
        style={{ backgroundColor: theme.primary }}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4">
          <p className="truncate font-display text-lg font-bold tracking-tight">{name}</p>
          <nav className="flex items-center gap-2 text-sm font-semibold">
            <Link href="/auth/login" className="rounded-lg px-3 py-2 transition-opacity hover:opacity-80">
              Se connecter
            </Link>
            <Link
              href={registerHref}
              className="rounded-lg bg-white px-4 py-2 transition-opacity hover:opacity-90"
              style={{ color: theme.secondary }}
            >
              Créer un compte
            </Link>
          </nav>
        </div>
        <div className="mx-auto max-w-3xl px-5 pb-10 pt-6">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            {shop.slogan || "Boostez vos réseaux sociaux dès aujourd’hui"}
          </h1>
          <p className="mt-3 max-w-xl leading-relaxed text-white/85">
            {shop.welcome ||
              "Followers, vues, likes, commentaires : livraison rapide, paiement Mobile Money et suivi de vos commandes en temps réel."}
          </p>
          <Link
            href={registerHref}
            className="mt-6 inline-block rounded-xl bg-white px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
            style={{ color: theme.secondary }}
          >
            Commencer maintenant
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-10">
        <section aria-labelledby="services-title" className="flex flex-col gap-4">
          <h2 id="services-title" className="font-display text-2xl font-bold tracking-tight">
            Nos services
          </h2>
          {groups.length > 0 ? (
            groups.map((group) => (
              <div key={group.network} className="overflow-hidden rounded-2xl border border-brume bg-white">
                <div className="flex items-center gap-3 border-b border-brume px-5 py-4">
                  <NetworkBadge network={group.network} className="size-9 shrink-0" />
                  <h3 className="font-semibold">{networkLabel(group.network)}</h3>
                </div>
                <ul className="divide-y divide-brume">
                  {group.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                      <span className="min-w-0 text-sm">{item.name}</span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">
                        {formatFcfa(item.pricePer1000)}
                        <span className="font-normal text-nuit/60"> / 1 000</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <p className="rounded-2xl border border-brume bg-white p-6 text-sm text-nuit/60">
              Les services de cette boutique arrivent bientôt.
            </p>
          )}
        </section>

        {shop.about && (
          <section aria-labelledby="about-title" className="rounded-2xl border border-brume bg-white p-5">
            <h2 id="about-title" className="font-semibold">
              À propos
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-nuit/70">{shop.about}</p>
          </section>
        )}

        {(whatsapp || shop.email) && (
          <section aria-label="Contact" className="flex flex-wrap gap-3">
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#25d366] px-5 py-3 text-sm font-semibold text-nuit transition-opacity hover:opacity-90"
              >
                Nous écrire sur WhatsApp
              </a>
            )}
            {shop.email && (
              <a
                href={`mailto:${shop.email}`}
                className="rounded-xl border border-brume bg-white px-5 py-3 text-sm font-semibold transition-colors hover:bg-fond"
              >
                {shop.email}
              </a>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-brume py-6 text-center text-xs text-nuit/60">
        Boutique propulsée par BoostCentral
      </footer>
    </>
  );
}
