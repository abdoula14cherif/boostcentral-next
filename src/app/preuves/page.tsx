import Link from "next/link";
import { Logo } from "@/components/logo";
import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { getPublicProofs } from "@/services/proofs";

export const revalidate = 300;

export const metadata = {
  title: "Nos résultats",
  description: "Des résultats avant et après, issus de vraies commandes livrées par BoostCentral.",
};

export default async function ProofsPage() {
  const proofs = await getPublicProofs();

  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link href="/" aria-label="BoostCentral, accueil">
          <Logo />
        </Link>
        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link href="/dashboard" className="rounded-lg px-3 py-2 text-nuit/70 transition-colors hover:text-nuit">
            Mon espace
          </Link>
          <Link
            href="/auth/register"
            className="rounded-lg bg-nuit px-4 py-2 text-white transition-colors hover:bg-nuit/85"
          >
            Créer un compte
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            Des résultats que tu peux vérifier.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-nuit/70">
            Avant et après, issus de vraies commandes livrées par BoostCentral.
          </p>
        </div>

        {proofs.length > 0 ? (
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {proofs.map((proof) => (
              <li key={proof.id} className="overflow-hidden rounded-2xl border border-brume bg-white">
                <div className="grid grid-cols-2 gap-px bg-brume">
                  {[
                    { label: "Avant", src: proof.before },
                    { label: "Après", src: proof.after },
                  ].map((image) => (
                    <figure key={image.label} className="relative bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image.src}
                        alt={`${image.label} : ${proof.title}`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="aspect-[3/4] w-full object-cover object-top"
                      />
                      <figcaption className="absolute left-2 top-2 rounded-full bg-nuit/80 px-2.5 py-0.5 text-xs font-semibold text-white">
                        {image.label}
                      </figcaption>
                    </figure>
                  ))}
                </div>
                <div className="flex items-start gap-3 p-4">
                  {proof.network && <NetworkBadge network={proof.network} className="size-9 shrink-0" />}
                  <div className="min-w-0">
                    <h2 className="font-semibold">{proof.title}</h2>
                    {proof.network && <p className="text-xs text-nuit/60">{networkLabel(proof.network)}</p>}
                    {proof.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-nuit/70">{proof.description}</p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-12 rounded-2xl border border-brume bg-white p-6 text-sm text-nuit/60">
            Aucune preuve publiée pour l’instant.
          </p>
        )}

        <section className="mt-16 rounded-3xl bg-[linear-gradient(135deg_in_oklch,#0066ff_0%,#0066ff_38%,#ff6600_125%)] p-8 text-white sm:p-10">
          <h2 className="font-display text-2xl font-bold tracking-tight">Prêt à obtenir les mêmes résultats ?</h2>
          <Link
            href="/auth/register"
            className="mt-5 inline-block rounded-xl bg-white px-5 py-3 text-sm font-semibold text-cobalt transition-colors hover:bg-white/90"
          >
            Créer mon compte
          </Link>
        </section>
      </main>
    </>
  );
}
