"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { CopyButton } from "@/components/copy-button";
import { affiliateGain } from "@/lib/affiliate";
import { formatFcfa } from "@/lib/format";
import type { Product } from "@/services/affiliate";
import { saveLinkAction, type AffiliateState } from "./actions";

const initialState: AffiliateState = {};

type LinkFormProps = {
  product: Product;
  existing: { slug: string; price: number } | null;
  siteUrl: string;
};

export function LinkForm({ product, existing, siteUrl }: LinkFormProps) {
  const [state, action] = useActionState(saveLinkAction, initialState);
  const [price, setPrice] = useState(String(existing?.price ?? product.prix_plateforme));

  const numericPrice = Number(price) || 0;
  const gain = affiliateGain(product.prix_plateforme, numericPrice);
  const belowPlatform = numericPrice < product.prix_plateforme;
  const link = existing ? `${siteUrl}/p/${existing.slug}` : null;

  return (
    <div className="flex flex-col gap-3">
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="productId" value={product.id} />
        <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
          Ton prix de vente (FCFA)
          <input
            name="price"
            required
            inputMode="numeric"
            value={price}
            onChange={(event) => setPrice(event.target.value.replace(/[^0-9.]/g, ""))}
            className="rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base tabular-nums text-nuit focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
          />
        </label>
        <p className="text-sm text-nuit/70">
          {belowPlatform ? (
            <span className="text-red-700">Minimum {formatFcfa(product.prix_plateforme)}.</span>
          ) : (
            <>
              Ton gain par vente :{" "}
              <span className="font-display text-lg font-bold tabular-nums text-valide">{formatFcfa(gain)}</span>
            </>
          )}
        </p>
        <FormMessage state={state} />
        <button
          type="submit"
          disabled={belowPlatform}
          className="rounded-lg bg-cobalt px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0052cc] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {existing ? "Mettre à jour mon prix" : "Générer mon lien"}
        </button>
      </form>

      {link && (
        <div className="flex flex-col gap-3 border-t border-brume pt-3">
          <p className="break-all rounded-lg bg-fond px-3 py-2.5 font-mono text-xs">{link}</p>
          <div className="flex flex-wrap gap-2">
            <CopyButton value={link} label="Copier le lien" tone="solid" />
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${product.nom} : ${link}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#25d366] px-4 py-2.5 text-sm font-semibold text-nuit transition-opacity hover:opacity-90"
            >
              Partager
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
