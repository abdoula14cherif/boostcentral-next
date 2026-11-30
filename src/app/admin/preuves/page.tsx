import { networkLabel } from "@/components/network-icon";
import { listProofs } from "@/services/admin-catalog";
import { getPublicCatalog, summarizeNetworks } from "@/services/catalog";
import { deleteProofAction } from "../catalog-actions";
import { ProofForm } from "./proof-form";

export const metadata = { title: "Preuves" };

const isSecure = (url: string) => /^https:\/\//i.test(url);

export default async function AdminProofsPage() {
  const [proofs, catalog] = await Promise.all([listProofs(), getPublicCatalog()]);
  const networks = summarizeNetworks(catalog).map((item) => item.network);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Preuves</h1>

      <section className="rounded-2xl border border-brume bg-white p-5">
        <h2 className="mb-4 font-semibold">Publier une preuve</h2>
        <ProofForm networks={networks} />
      </section>

      <ul className="flex flex-col gap-3">
        {proofs.map((proof) => (
          <li key={proof.id} className="overflow-hidden rounded-2xl border border-brume bg-white">
            <div className="grid grid-cols-2 gap-px bg-brume">
              {[proof.before, proof.after].map(
                (src, index) =>
                  isSecure(src) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={src}
                      src={src}
                      alt={index === 0 ? "Avant" : "Après"}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="aspect-[3/4] w-full bg-white object-cover object-top"
                    />
                  )
              )}
            </div>
            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-semibold">{proof.title}</p>
                {proof.network && <p className="text-xs text-nuit/60">{networkLabel(proof.network)}</p>}
              </div>
              <details className="group">
                <summary className="cursor-pointer list-none text-sm font-medium text-red-700 [&::-webkit-details-marker]:hidden">
                  Supprimer
                </summary>
                <form action={deleteProofAction} className="mt-2">
                  <input type="hidden" name="id" value={proof.id} />
                  <button
                    type="submit"
                    className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800"
                  >
                    Confirmer
                  </button>
                </form>
              </details>
            </div>
          </li>
        ))}
      </ul>
      {proofs.length === 0 && (
        <p className="rounded-2xl border border-brume bg-white px-5 py-8 text-center text-sm text-nuit/60">
          Aucune preuve publiée.
        </p>
      )}
    </div>
  );
}
