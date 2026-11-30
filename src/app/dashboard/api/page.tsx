import { CopyButton } from "@/components/copy-button";
import { env } from "@/lib/env";
import { formatInteger } from "@/lib/format";
import { MAX_KEYS_PER_USER } from "@/lib/api-limits";
import { getUsageByDay, listApiKeys } from "@/services/api-keys";
import { getCurrentProfile } from "@/services/profile";
import { ApiTabs } from "./api-tabs";
import { CreateKeyForm } from "./create-key-form";
import { KeyCard } from "./key-card";

export const metadata = { title: "API développeur" };

const weekday = new Intl.DateTimeFormat("fr-FR", { weekday: "short" });

export default async function ApiPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const [keys, usage] = await Promise.all([listApiKeys(profile.id), getUsageByDay(profile.id, 7)]);

  const endpoint = `${env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/api/v1`;
  const totalWeek = usage.reduce((sum, item) => sum + item.requests, 0);
  const peak = Math.max(1, ...usage.map((item) => item.requests));
  const canCreate = keys.length < MAX_KEYS_PER_USER;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Espace développeur</h1>
        <p className="mt-1 text-sm text-nuit/60">
          Intègre BoostCentral à tes outils : consulte ton solde, les services et suis tes commandes.
        </p>
      </div>

      <ApiTabs />

      <section aria-labelledby="endpoint-title" className="rounded-2xl border border-brume bg-white p-5">
        <h2 id="endpoint-title" className="font-semibold">
          URL de l’API
        </h2>
        <p className="mt-3 break-all rounded-lg bg-fond px-3 py-2.5 font-mono text-sm">
          <span className="mr-2 font-semibold text-cobalt">POST</span>
          {endpoint}
        </p>
        <div className="mt-3">
          <CopyButton value={endpoint} label="Copier l’URL" tone="solid" />
        </div>
      </section>

      <section aria-labelledby="usage-title" className="rounded-2xl border border-brume bg-white p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="usage-title" className="font-semibold">
            Utilisation
          </h2>
          <p className="text-sm text-nuit/60">
            <span className="font-display text-lg font-bold tabular-nums text-nuit">{formatInteger(totalWeek)}</span>{" "}
            requêtes sur 7 jours
          </p>
        </div>
        <div
          role="img"
          aria-label={`Requêtes des 7 derniers jours : ${totalWeek}`}
          className="mt-5 flex h-28 items-end gap-2"
        >
          {usage.map((item) => (
            <div key={item.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <div
                title={`${formatInteger(item.requests)} requêtes`}
                className={`w-full rounded-t-md ${item.requests > 0 ? "bg-cobalt" : "bg-brume"}`}
                style={{ height: `${Math.max(3, (item.requests / peak) * 100)}%` }}
              />
              <span className="text-[11px] text-nuit/60">{weekday.format(new Date(`${item.day}T12:00:00`))}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="keys-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="keys-title" className="font-semibold">
            Mes clés API
          </h2>
          <p className="text-sm text-nuit/60">
            {keys.length} / {MAX_KEYS_PER_USER}
          </p>
        </div>
        {keys.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {keys.map((apiKey) => (
              <KeyCard key={apiKey.id} apiKey={apiKey} />
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-brume bg-white p-5 text-sm text-nuit/60">
            Tu n’as pas encore de clé. Crée la première ci-dessous.
          </p>
        )}
      </section>

      <section aria-labelledby="create-title" className="rounded-2xl border border-brume bg-white p-5">
        <h2 id="create-title" className="font-semibold">
          Créer une clé
        </h2>
        <p className="mt-1 mb-4 text-sm text-nuit/60">
          Utilise une clé par application : tu pourras la mettre en pause ou la révoquer sans toucher aux autres.
        </p>
        {canCreate ? (
          <CreateKeyForm />
        ) : (
          <p className="text-sm text-nuit/70">
            Tu as atteint la limite de {MAX_KEYS_PER_USER} clés. Révoque-en une pour en créer une nouvelle.
          </p>
        )}
      </section>
    </div>
  );
}
