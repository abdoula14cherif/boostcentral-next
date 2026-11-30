import { NetworkBadge, networkLabel } from "@/components/network-icon";
import { formatFcfa, formatInteger } from "@/lib/format";
import { getVipStatus } from "@/lib/vip";
import { getUserStats } from "@/services/stats";

export const metadata = { title: "Mes stats" };

export default async function StatsPage() {
  const stats = await getUserStats();
  const vip = getVipStatus(stats.totalRecharged);

  const tiles = [
    { label: "Commandes", value: formatInteger(stats.orderCount), unit: "", tone: "text-cobalt" },
    { label: "Total dépensé", value: formatInteger(stats.totalSpent), unit: "FCFA", tone: "text-nuit" },
    { label: "Économies VIP", value: formatInteger(stats.savings), unit: "FCFA", tone: "text-valide" },
    { label: "Total rechargé", value: formatInteger(stats.totalRecharged), unit: "FCFA", tone: "text-braise" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold tracking-tight">Mes stats</h1>

      <dl className="grid grid-cols-2 gap-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-2xl border border-brume bg-white p-4">
            <dt className="text-xs text-nuit/60">{tile.label}</dt>
            <dd className={`mt-1 truncate font-display text-2xl font-bold tabular-nums ${tile.tone}`}>
              {tile.value}
              {tile.unit && <span className="ml-1 text-sm font-medium text-nuit/60">{tile.unit}</span>}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="vip-title" className="rounded-2xl border border-brume bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="vip-title" className="text-sm text-nuit/60">
              Niveau VIP
            </h2>
            <p className="font-display text-2xl font-bold">{vip.current.name}</p>
          </div>
          <span className="rounded-full bg-cobalt/10 px-3 py-1 text-sm font-semibold text-cobalt">
            Remise {Math.round(vip.current.discount * 100)} %
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progression vers le niveau suivant"
          aria-valuenow={vip.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-4 h-2.5 overflow-hidden rounded-full bg-brume"
        >
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg_in_oklch,#0066ff,#ff6600)]"
            style={{ width: `${vip.progress}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-nuit/70">
          {vip.next
            ? `Encore ${formatFcfa(vip.remaining)} de recharges pour passer ${vip.next.name} (remise ${Math.round(vip.next.discount * 100)} %).`
            : "Tu as atteint le niveau maximum."}
        </p>
      </section>

      <section aria-labelledby="split-title" className="rounded-2xl border border-brume bg-white p-5">
        <h2 id="split-title" className="font-semibold">
          Répartition par réseau
        </h2>
        {stats.networks.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-4">
            {stats.networks.map((item) => (
              <li key={item.network} className="flex items-center gap-3">
                <NetworkBadge network={item.network} className="size-9 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-medium">{networkLabel(item.network)}</p>
                    <p className="whitespace-nowrap text-sm tabular-nums text-nuit/70">
                      {formatFcfa(item.total)} · {item.count}
                    </p>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brume">
                    <div className="h-full rounded-full bg-cobalt" style={{ width: `${item.share}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-nuit/60">Passe ta première commande pour voir tes statistiques.</p>
        )}
      </section>
    </div>
  );
}
