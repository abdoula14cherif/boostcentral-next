import Link from "next/link";
import { affiliateGain, AFFILIATE_BASE_RATE } from "@/lib/affiliate";
import { env } from "@/lib/env";
import { formatDay, formatFcfa, formatInteger } from "@/lib/format";
import { getAffiliateStats, getEarnings, listMyLinks, listProducts } from "@/services/affiliate";
import { getCurrentProfile } from "@/services/profile";
import { LinkForm } from "./link-form";
import { TransferForm } from "./transfer-form";

export const metadata = { title: "Vendre et gagner" };

const SALE_STATUSES: Record<string, { label: string; pill: string }> = {
  valide: { label: "Payée", pill: "bg-valide/10 text-valide" },
  en_attente: { label: "En attente", pill: "bg-brume text-nuit/70" },
  annule: { label: "Annulée", pill: "bg-red-50 text-red-700" },
};

export default async function AffiliationPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const siteUrl = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const [products, links, stats, wallet] = await Promise.all([
    listProducts(),
    listMyLinks(profile.id),
    getAffiliateStats(profile.id),
    getEarnings(profile.id),
  ]);

  const rate = Math.round(AFFILIATE_BASE_RATE * 100);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Vendre et gagner</h1>
        <p className="mt-1 text-sm leading-relaxed text-nuit/60">
          Choisis un produit, fixe ton prix, partage ton lien. Tu gagnes {rate} % du prix plateforme, plus ta marge.
        </p>
      </div>

      <section
        aria-label="Mes gains"
        className="rounded-3xl bg-[linear-gradient(135deg_in_oklch,#0066ff_0%,#0066ff_38%,#ff6600_125%)] p-6 text-white sm:p-8"
      >
        <p className="text-sm font-medium text-white/85">Mes gains disponibles</p>
        <p className="mt-2 font-display text-5xl font-bold leading-none tracking-tight tabular-nums">
          {formatInteger(wallet.earnings)}
          <span className="ml-2 text-2xl font-semibold text-white/80">FCFA</span>
        </p>
        <p className="mt-2 text-sm text-white/85">
          {formatInteger(stats.sales)} vente{stats.sales > 1 ? "s" : ""} payée{stats.sales > 1 ? "s" : ""} ·{" "}
          {formatFcfa(stats.earned)} gagnés au total
        </p>
        <div className="mt-6 flex flex-wrap items-start gap-3">
          <TransferForm disabled={wallet.earnings <= 0} />
          <Link
            href="/dashboard/retirer"
            className="rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
          >
            Retirer
          </Link>
        </div>
      </section>

      <section aria-labelledby="products-title" className="flex flex-col gap-3">
        <h2 id="products-title" className="font-semibold">
          Produits à vendre
        </h2>
        {products.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {products.map((product) => (
              <li key={product.id} className="overflow-hidden rounded-2xl border border-brume bg-white">
                {product.image_url && /^https:\/\//i.test(product.image_url) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image_url}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover"
                  />
                )}
                <div className="flex flex-col gap-4 p-5">
                  <div>
                    <h3 className="font-semibold">{product.nom}</h3>
                    {product.description && (
                      <p className="mt-1 text-sm leading-relaxed text-nuit/60">{product.description}</p>
                    )}
                    <p className="mt-2 text-sm text-nuit/70">
                      Prix plateforme :{" "}
                      <span className="font-semibold tabular-nums">{formatFcfa(product.prix_plateforme)}</span> · gain
                      minimum{" "}
                      <span className="font-semibold tabular-nums text-valide">
                        {formatFcfa(affiliateGain(product.prix_plateforme, product.prix_plateforme))}
                      </span>
                    </p>
                  </div>
                  <LinkForm product={product} existing={links.get(product.id) ?? null} siteUrl={siteUrl} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-brume bg-white p-6 text-sm text-nuit/60">
            Aucun produit disponible pour le moment.
          </p>
        )}
      </section>

      <section aria-labelledby="sales-title" className="overflow-hidden rounded-2xl border border-brume bg-white">
        <h2 id="sales-title" className="border-b border-brume px-5 py-4 font-semibold">
          Mes ventes récentes
        </h2>
        {stats.recent.length > 0 ? (
          <ul className="divide-y divide-brume">
            {stats.recent.map((sale, index) => {
              const status = SALE_STATUSES[sale.status] ?? { label: sale.status, pill: "bg-brume text-nuit/70" };
              return (
                <li key={`${sale.createdAt}-${index}`} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{sale.product}</p>
                    <p className="text-xs text-nuit/60">
                      {formatFcfa(sale.amount)} · {formatDay(sale.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-semibold tabular-nums text-valide">+{formatFcfa(sale.gain)}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.pill}`}>{status.label}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-6 text-sm text-nuit/60">Aucune vente pour le moment.</p>
        )}
      </section>
    </div>
  );
}
