import { DEFAULT_RATE_LIMIT, MAX_RATE_LIMIT_PER_MINUTE } from "@/lib/api-limits";

type Defaults = {
  name?: string;
  rateLimit?: number;
  dailyLimit?: number | null;
  allowedIps?: string[] | null;
};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function KeySettingsFields({ defaults = {} }: { defaults?: Defaults }) {
  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Nom de la clé
        <input
          name="name"
          required
          maxLength={40}
          defaultValue={defaults.name}
          placeholder="Ex : Mon panneau SMM"
          className={INPUT}
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Requêtes maximum par minute
        <input
          name="rateLimit"
          required
          inputMode="numeric"
          defaultValue={defaults.rateLimit ?? DEFAULT_RATE_LIMIT}
          className={INPUT}
        />
        <span className="text-xs font-normal text-nuit/60">
          Entre 1 et {MAX_RATE_LIMIT_PER_MINUTE}. Au-delà, l’API répond 429.
        </span>
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Dépense maximum par jour (FCFA)
        <input
          name="dailyLimit"
          inputMode="numeric"
          defaultValue={defaults.dailyLimit ?? ""}
          placeholder="Illimitée"
          className={INPUT}
        />
        <span className="text-xs font-normal text-nuit/60">
          Plafonne les commandes passées avec cette clé. Laisse vide pour ne pas limiter.
        </span>
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Adresses IP autorisées
        <textarea
          name="allowedIps"
          rows={2}
          defaultValue={defaults.allowedIps?.join(", ") ?? ""}
          placeholder="Toutes (laisse vide) ou : 203.0.113.10, 203.0.113.11"
          className={INPUT}
        />
        <span className="text-xs font-normal text-nuit/60">
          Si tu en renseignes, seules ces adresses pourront utiliser la clé.
        </span>
      </label>
    </div>
  );
}
