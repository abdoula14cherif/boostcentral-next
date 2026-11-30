import { CopyButton } from "@/components/copy-button";
import { NetworkIcon } from "@/components/network-icon";
import { env } from "@/lib/env";
import { formatFcfa, formatInteger } from "@/lib/format";
import { logger } from "@/lib/logger";
import { COMMISSION_RATE, MIN_CONVERSION_POINTS } from "@/lib/referral";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getCurrentProfile } from "@/services/profile";
import { ConvertForm } from "./convert-form";

export const metadata = { title: "Parrainage" };

const STEPS = [
  "Ton ami crée son compte avec ton code ou ton lien.",
  "Il recharge son solde.",
  "Tu reçois des points sur chacune de ses recharges, que tu convertis en solde.",
];

async function resolveReferralCode(userId: string, existing: string | null) {
  if (existing) return existing;

  const { data, error } = await supabaseAdmin.rpc("ensure_referral_code", { p_user_id: userId });
  if (error) {
    logger.error("referral.ensure_failed", { userId, message: error.message });
    return null;
  }
  return typeof data === "string" ? data : null;
}

export default async function ReferralPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const code = await resolveReferralCode(profile.id, profile.referral_code);
  if (!code) {
    return (
      <p className="rounded-2xl border border-brume bg-white p-6 text-sm text-nuit/70">
        Ton code de parrainage n’est pas disponible pour le moment. Réessaie dans un instant.
      </p>
    );
  }

  const link = `${env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/auth/register?ref=${encodeURIComponent(code)}`;
  const shareText = `Rejoins BoostCentral avec mon code ${code} : ${link}`;
  const commission = Math.round(COMMISSION_RATE * 100);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Parrainage</h1>

      <section className="rounded-3xl bg-cobalt p-6 text-white sm:p-8">
        <h2 className="font-display text-2xl font-bold leading-tight">
          Invite tes amis, gagne {commission} % de leurs recharges
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-white/85">
          Chaque recharge de tes filleuls te rapporte des points, convertibles en solde.
        </p>
        <p className="mt-6 rounded-xl bg-white/15 px-4 py-3 text-center font-mono text-xl font-semibold tracking-widest">
          {code}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <CopyButton value={code} label="Copier le code" />
          <CopyButton value={link} label="Copier le lien" />
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#25d366] px-4 py-2.5 text-sm font-semibold text-nuit transition-opacity hover:opacity-90"
          >
            <NetworkIcon network="whatsapp" className="size-4" />
            Partager
          </a>
        </div>
      </section>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-brume bg-white p-4">
          <dt className="text-xs text-nuit/60">Points gagnés</dt>
          <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-braise">
            {formatInteger(profile.points)}
          </dd>
          <p className="mt-0.5 text-xs text-nuit/60">= {formatFcfa(profile.points)}</p>
        </div>
        <div className="rounded-2xl border border-brume bg-white p-4">
          <dt className="text-xs text-nuit/60">Filleuls</dt>
          <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-cobalt">
            {formatInteger(profile.referral_count)}
          </dd>
        </div>
      </dl>

      <section aria-labelledby="convert-title" className="rounded-2xl border border-brume bg-white p-5">
        <h2 id="convert-title" className="font-semibold">
          Convertir mes points
        </h2>
        <p className="mt-1 mb-4 text-sm text-nuit/60">1 point = 1 FCFA ajouté à ton solde.</p>
        <ConvertForm points={profile.points} minimum={MIN_CONVERSION_POINTS} />
      </section>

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
    </div>
  );
}
