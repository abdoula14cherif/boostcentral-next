import { ChevronDown } from "lucide-react";
import { formatDay, formatFcfa, formatInteger } from "@/lib/format";
import type { ApiKey } from "@/services/api-keys";
import { revokeKeyAction, setKeyStatusAction } from "./actions";
import { KeySettingsForm } from "./key-settings-form";

const STATUS_STYLES = {
  active: { label: "Active", pill: "bg-valide/10 text-valide" },
  paused: { label: "En pause", pill: "bg-amber-100 text-amber-800" },
  revoked: { label: "Révoquée", pill: "bg-red-50 text-red-700" },
};

const SUMMARY =
  "flex cursor-pointer list-none items-center justify-between rounded-lg px-1 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden";

export function KeyCard({ apiKey }: { apiKey: ApiKey }) {
  const status = STATUS_STYLES[apiKey.status];
  const paused = apiKey.status === "paused";

  return (
    <li className="rounded-2xl border border-brume bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold">{apiKey.name}</p>
          <p className="mt-0.5 font-mono text-sm text-nuit/60">{apiKey.prefix}…</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.pill}`}>{status.label}</span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div>
          <dt className="text-xs text-nuit/60">Requêtes</dt>
          <dd className="font-medium tabular-nums">{formatInteger(apiKey.total_requests)}</dd>
        </div>
        <div>
          <dt className="text-xs text-nuit/60">Dernière utilisation</dt>
          <dd className="font-medium">{apiKey.last_used_at ? formatDay(apiKey.last_used_at) : "Jamais"}</dd>
        </div>
        <div>
          <dt className="text-xs text-nuit/60">Débit maximum</dt>
          <dd className="font-medium tabular-nums">{apiKey.rate_limit_per_minute} / min</dd>
        </div>
        <div>
          <dt className="text-xs text-nuit/60">Dépense max par jour</dt>
          <dd className="font-medium tabular-nums">
            {apiKey.daily_spend_limit === null ? "Illimitée" : formatFcfa(apiKey.daily_spend_limit)}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs text-nuit/60">Adresses IP autorisées</dt>
          <dd className="break-all font-medium">
            {apiKey.allowed_ips?.length ? apiKey.allowed_ips.join(", ") : "Toutes"}
          </dd>
        </div>
      </dl>

      <form action={setKeyStatusAction} className="mt-4">
        <input type="hidden" name="id" value={apiKey.id} />
        <input type="hidden" name="status" value={paused ? "active" : "paused"} />
        <button
          type="submit"
          className="w-full rounded-lg border border-brume px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-fond"
        >
          {paused ? "Reprendre la clé" : "Mettre en pause"}
        </button>
      </form>

      <details className="group mt-3 border-t border-brume pt-2">
        <summary className={SUMMARY}>
          Modifier le nom et les limites
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <KeySettingsForm apiKey={apiKey} />
      </details>

      <details className="group border-t border-brume pt-2">
        <summary className={`${SUMMARY} text-red-700`}>
          Révoquer la clé
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <form action={revokeKeyAction} className="mt-3 flex flex-col gap-3">
          <input type="hidden" name="id" value={apiKey.id} />
          <p className="text-sm text-nuit/70">
            La clé cessera immédiatement de fonctionner. Cette action est définitive.
          </p>
          <button
            type="submit"
            className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-800"
          >
            Confirmer la révocation
          </button>
        </form>
      </details>
    </li>
  );
}
