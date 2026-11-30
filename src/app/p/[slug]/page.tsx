import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/logo";
import { formatFcfa } from "@/lib/format";
import { getPublicProduct, getSaleStatus } from "@/services/affiliate";
import { AutoRefresh } from "./auto-refresh";
import { PurchaseForm } from "./purchase-form";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string; echec?: string }>;
};

export const metadata = { robots: { index: false } };

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { ref, echec } = await searchParams;
  if (!/^[a-z0-9]{3,12}$/.test(slug)) notFound();

  const product = await getPublicProduct(slug);
  if (!product) notFound();

  const sale = ref ? await getSaleStatus(ref) : null;

  return (
    <>
      <header className="mx-auto flex max-w-xl items-center justify-between px-5 py-5">
        <Link href="/" aria-label="BoostCentral, accueil">
          <Logo />
        </Link>
      </header>

      <main className="mx-auto flex max-w-xl flex-col gap-5 px-5 pb-16">
        <article className="overflow-hidden rounded-2xl border border-brume bg-white">
          {product.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt=""
              decoding="async"
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          )}
          <div className="p-5">
            <h1 className="font-display text-2xl font-bold tracking-tight">{product.name}</h1>
            {product.description && (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-nuit/70">{product.description}</p>
            )}
            <p className="mt-4 font-display text-3xl font-bold tabular-nums text-braise">{formatFcfa(product.price)}</p>
          </div>
        </article>

        {echec && !sale && (
          <p role="alert" className="rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">
            Paiement annulé ou échoué. Tu peux réessayer ci-dessous.
          </p>
        )}

        {sale?.paid ? (
          <section className="rounded-2xl border border-valide/30 bg-valide/10 p-5">
            <h2 className="font-display text-xl font-bold text-valide">Merci pour ton achat !</h2>
            {sale.delivery ? (
              <>
                <p className="mt-2 text-sm text-nuit/80">Ton accès est prêt :</p>
                <a
                  href={sale.delivery}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block rounded-xl bg-cobalt px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0052cc]"
                >
                  Accéder à mon achat
                </a>
              </>
            ) : (
              <p className="mt-2 text-sm text-nuit/80">Ton achat est confirmé. Tu recevras ton accès très vite.</p>
            )}
          </section>
        ) : sale && !sale.cancelled ? (
          <section role="status" className="rounded-2xl border border-brume bg-white p-5">
            <AutoRefresh seconds={10} />
            <h2 className="font-semibold">Paiement en cours de vérification</h2>
            <p className="mt-2 text-sm leading-relaxed text-nuit/70">
              Cette page se met à jour toute seule. Ton accès apparaîtra ici dès que le paiement est confirmé, ce
              qui peut prendre quelques minutes.
            </p>
          </section>
        ) : (
          <section className="rounded-2xl border border-brume bg-white p-5">
            <PurchaseForm slug={slug} />
          </section>
        )}
      </main>
    </>
  );
}
