"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { formatFcfa } from "@/lib/format";
import { activateResellerAction, type ResellerState } from "./actions";

const initialState: ResellerState = {};

const MODELS = [
  {
    value: "marge",
    title: "Mes propres prix",
    text: "Tu fixes tes prix de vente et tu gardes la différence avec le prix de base sur chaque commande.",
  },
  {
    value: "commission",
    title: "Commission",
    text: "Tes clients paient le prix standard et tu reçois 10 % de chaque commande.",
  },
];

type ActivateFormProps = { siteUrl: string; price: number; balance: number };

export function ActivateForm({ siteUrl, price, balance }: ActivateFormProps) {
  const [state, action] = useActionState(activateResellerAction, initialState);
  const [slug, setSlug] = useState("");
  const insufficient = balance < price;

  return (
    <form action={action} className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium text-nuit/70">Ton modèle de gain</legend>
        {MODELS.map((model) => (
          <label
            key={model.value}
            className="flex cursor-pointer flex-col gap-1 rounded-xl border border-brume bg-white p-4 transition-colors has-[:checked]:border-cobalt has-[:checked]:bg-cobalt/5"
          >
            <span className="flex items-center gap-2 font-semibold">
              <input type="radio" name="model" value={model.value} required className="accent-[#0066ff]" />
              {model.title}
            </span>
            <span className="text-sm leading-relaxed text-nuit/70">{model.text}</span>
          </label>
        ))}
      </fieldset>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Ton identifiant de boutique
        <input
          name="slug"
          required
          autoComplete="off"
          autoCapitalize="none"
          maxLength={30}
          value={slug}
          onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
          placeholder="ex : mon-shop"
          className="rounded-lg border border-brume bg-white px-3.5 py-3 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
        />
        <span className="break-all text-xs font-normal text-nuit/60">
          {siteUrl}/r/{slug || "ton-identifiant"}
        </span>
      </label>

      <FormMessage state={state} />

      {insufficient ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          Il faut {formatFcfa(price)} pour activer le mode revendeur (solde : {formatFcfa(balance)}).{" "}
          <Link href="/dashboard/recharge" className="font-semibold underline">
            Recharger
          </Link>
        </p>
      ) : (
        <SubmitButton>Activer pour {formatFcfa(price)}</SubmitButton>
      )}
    </form>
  );
}
