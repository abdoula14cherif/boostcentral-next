"use client";

import Link from "next/link";
import { useState } from "react";
import { NetworkIcon, networkLabel } from "@/components/network-icon";
import { formatInteger, formatNumber } from "@/lib/format";
import type { CatalogService } from "@/services/catalog";
import { AnimatedNumber } from "./animated-number";

const PRESETS = [100, 1000, 5000, 10000];

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function PriceSimulator({ services }: { services: CatalogService[] }) {
  const networks = [...new Set(services.map((item) => item.reseau))];
  const [network, setNetwork] = useState(networks[0]);
  const [serviceId, setServiceId] = useState<string | undefined>(
    services.find((item) => item.reseau === networks[0])?.id
  );
  const [rawQuantity, setRawQuantity] = useState("1000");

  const options = services.filter((item) => item.reseau === network);
  const service = options.find((item) => item.id === serviceId) ?? options[0];
  if (!service) return null;

  const requested = Number.parseInt(rawQuantity, 10);
  const quantity = clamp(
    Number.isNaN(requested) ? service.min_qte : requested,
    service.min_qte,
    service.max_qte
  );
  const total = Math.round(service.prix_fcfa * quantity);

  function selectNetwork(next: string) {
    setNetwork(next);
    setServiceId(services.find((item) => item.reseau === next)?.id);
  }

  return (
    <section
      aria-label="Simulateur de prix"
      className="relative overflow-hidden rounded-2xl border border-brume bg-white shadow-[0_24px_48px_-28px_rgba(14,26,51,0.35)]"
    >
      <div className="flex flex-col gap-5 p-6">
        <fieldset className="flex min-w-0 flex-col">
          <legend className="mb-2 text-sm font-medium text-nuit/70">Réseau</legend>
          <div className="-mx-6 overflow-x-auto px-6 pb-1 [scrollbar-width:none] [mask-image:linear-gradient(to_right,transparent,#000_1.5rem,#000_calc(100%_-_1.5rem),transparent)] [&::-webkit-scrollbar]:hidden">
            <div className="flex w-max gap-2">
              {networks.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={item === network}
                  onClick={(event) => {
                    selectNetwork(item);
                    event.currentTarget.scrollIntoView({
                      behavior: "smooth",
                      inline: "center",
                      block: "nearest",
                    });
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    item === network
                      ? "border-nuit bg-nuit text-white"
                      : "border-brume bg-white text-nuit hover:border-nuit/40"
                  }`}
                >
                  <NetworkIcon network={item} className="size-4" />
                  {networkLabel(item)}
                </button>
              ))}
            </div>
          </div>
        </fieldset>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
          Service
          <select
            value={service.id}
            onChange={(event) => setServiceId(event.target.value)}
            className="w-full min-w-0 truncate rounded-lg border border-brume bg-white py-2.5 pl-3 pr-9 text-base text-nuit focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
          >
            {options.map((item) => (
              <option key={item.id} value={item.id}>
                {item.categorie}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-2">
          <label htmlFor="simulator-quantity" className="text-sm font-medium text-nuit/70">
            Quantité
          </label>
          <input
            id="simulator-quantity"
            inputMode="numeric"
            autoComplete="off"
            value={rawQuantity}
            onChange={(event) => setRawQuantity(event.target.value.replace(/\D/g, ""))}
            className="rounded-lg border border-brume bg-white px-3 py-2.5 text-base tabular-nums text-nuit focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
          />
          <div className="flex flex-wrap gap-2">
            {PRESETS.filter((preset) => preset >= service.min_qte && preset <= service.max_qte).map(
              (preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRawQuantity(String(preset))}
                  className={`rounded-md border px-2.5 py-1 text-sm tabular-nums transition-colors ${
                    quantity === preset
                      ? "border-cobalt text-cobalt"
                      : "border-brume text-nuit/70 hover:border-nuit/40"
                  }`}
                >
                  {formatInteger(preset)}
                </button>
              )
            )}
          </div>
          <p className="text-sm text-nuit/60">
            De {formatInteger(service.min_qte)} à {formatInteger(service.max_qte)}
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="relative border-t border-dashed border-brume">
        <span className="absolute -left-3 -top-3 size-6 rounded-full border border-brume bg-fond" />
        <span className="absolute -right-3 -top-3 size-6 rounded-full border border-brume bg-fond" />
      </div>

      <div className="flex flex-col gap-4 p-6">
        <div>
          <p className="text-sm font-medium text-nuit/70">Total à payer</p>
          <p
            aria-hidden="true"
            className="mt-1 font-display text-5xl font-bold leading-none text-braise"
          >
            <AnimatedNumber value={total} format={formatInteger} />
            <span className="ml-2 text-xl font-medium text-nuit/60">FCFA</span>
          </p>
          <p className="sr-only" aria-live="polite">
            Total à payer : {formatInteger(total)} FCFA
          </p>
          <p className="mt-2 text-sm tabular-nums text-nuit/60">
            {formatInteger(quantity)} × {formatNumber(service.prix_fcfa)} FCFA l’unité
          </p>
        </div>
        <Link
          href="/auth/register"
          className="rounded-lg bg-braise-fonce px-5 py-3 text-center text-base font-semibold text-white transition-colors hover:bg-[#a63d00]"
        >
          Commander
        </Link>
        <p className="text-sm text-nuit/60">
          Tarif de base. Les remises s’appliquent au moment de la commande.
        </p>
      </div>
    </section>
  );
}
