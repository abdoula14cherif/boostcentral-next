"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { createPromoAction, type CatalogState } from "../catalog-actions";

const initialState: CatalogState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function PromoForm() {
  const [state, action] = useActionState(createPromoAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Code
        <input
          name="code"
          required
          maxLength={32}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="BIENVENUE10"
          className={`${INPUT} uppercase`}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Bonus sur la recharge (%)
        <input name="bonusPct" required inputMode="decimal" placeholder="10" className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Nombre d’utilisations maximum (facultatif)
        <input name="maxUses" inputMode="numeric" placeholder="Illimité" className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Date d’expiration (facultative)
        <input name="expiresAt" type="date" className={INPUT} />
      </label>
      <FormMessage state={state} />
      <SubmitButton>Créer le code</SubmitButton>
    </form>
  );
}
