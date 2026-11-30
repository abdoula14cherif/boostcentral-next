import { Gift, Tv } from "lucide-react";
import Link from "next/link";
import { formatFcfa, formatInteger } from "@/lib/format";
import { MIN_CONVERSION_POINTS } from "@/lib/referral";
import { getCurrentProfile } from "@/services/profile";

export const metadata = { title: "Gagner des points" };

export default async function EarnPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Gagner des points</h1>
        <p className="mt-1 text-sm text-nuit/60">1 point = 1 FCFA ajouté à ton solde.</p>
      </div>

      <section className="rounded-3xl bg-[linear-gradient(135deg_in_oklch,#0066ff_0%,#0066ff_38%,#ff6600_125%)] p-6 text-white sm:p-8">
        <p className="text-sm font-medium text-white/85">Tes points</p>
        <p className="mt-2 font-display text-5xl font-bold leading-none tracking-tight tabular-nums">
          {formatInteger(profile.points)}
        </p>
        <p className="mt-2 text-sm text-white/85">= {formatFcfa(profile.points)}</p>
        <Link
          href="/dashboard/parrainage"
          className="mt-6 inline-block rounded-xl bg-white px-5 py-3 text-sm font-semibold text-cobalt transition-colors hover:bg-white/90"
        >
          Convertir en solde
        </Link>
        <p className="mt-3 text-xs text-white/80">Minimum {formatInteger(MIN_CONVERSION_POINTS)} points.</p>
      </section>

      <ul className="flex flex-col gap-3">
        <li className="flex items-start gap-4 rounded-2xl border border-brume bg-white p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-cobalt/10 text-cobalt">
            <Gift className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Parrainage</h2>
              <span className="rounded-full bg-valide/10 px-2.5 py-0.5 text-xs font-medium text-valide">Actif</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-nuit/70">
              Invite tes amis : tu gagnes des points sur chacune de leurs recharges.
            </p>
            <Link href="/dashboard/parrainage" className="mt-2 inline-block text-sm font-semibold text-cobalt">
              Ouvrir le parrainage
            </Link>
          </div>
        </li>

        <li className="flex items-start gap-4 rounded-2xl border border-brume bg-white p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brume text-nuit/60">
            <Tv className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Récompenses publicitaires</h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                En maintenance
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-nuit/70">
              Cette option reviendra bientôt avec une vérification renforcée.
            </p>
          </div>
        </li>
      </ul>
    </div>
  );
}
