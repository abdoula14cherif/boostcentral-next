"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { RESELLER_THEMES } from "@/lib/reseller";
import type { ResellerProfile } from "@/services/reseller";
import { saveShopAction, type ResellerState } from "../actions";

const initialState: ResellerState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function ShopForm({ shop }: { shop: ResellerProfile["shop"] }) {
  const [state, action] = useActionState(saveShopAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Nom de la boutique
        <input name="name" maxLength={60} defaultValue={shop.name} placeholder="Ma boutique" className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Slogan
        <input name="slogan" maxLength={120} defaultValue={shop.slogan} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Message d’accueil
        <textarea name="welcome" rows={3} maxLength={300} defaultValue={shop.welcome} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        À propos
        <textarea name="about" rows={4} maxLength={1500} defaultValue={shop.about} className={INPUT} />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-nuit/70">Couleur</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(RESELLER_THEMES).map(([key, theme]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-brume px-3 py-2 text-sm font-medium transition-colors has-[:checked]:border-nuit has-[:checked]:bg-fond"
            >
              <input
                type="radio"
                name="theme"
                value={key}
                defaultChecked={shop.theme === key || (!RESELLER_THEMES[shop.theme] && key === "bleu")}
                className="sr-only"
              />
              <span aria-hidden="true" className="size-4 rounded-full" style={{ backgroundColor: theme.primary }} />
              {theme.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        WhatsApp (avec l’indicatif)
        <input name="whatsapp" inputMode="tel" defaultValue={shop.whatsapp} placeholder="+237…" className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Email de contact
        <input name="email" type="email" maxLength={254} defaultValue={shop.email} className={INPUT} />
      </label>

      <FormMessage state={state} />
      <SubmitButton>Enregistrer</SubmitButton>
    </form>
  );
}
