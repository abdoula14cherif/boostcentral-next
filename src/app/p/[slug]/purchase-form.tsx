"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { initSaleAction, type PurchaseState } from "./actions";

const initialState: PurchaseState = {};

export function PurchaseForm({ slug }: { slug: string }) {
  const [state, action] = useActionState(initSaleAction, initialState);
  const checkoutRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.checkout) checkoutRef.current?.submit();
  }, [state.checkout]);

  return (
    <>
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="slug" value={slug} />
        <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
          Ton adresse email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="toi@exemple.com"
            className="rounded-lg border border-brume bg-white px-3.5 py-3 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
          />
          <span className="text-xs font-normal text-nuit/60">Ton accès te sera donné sur cette page après paiement.</span>
        </label>
        <FormMessage state={state} />
        <SubmitButton>Acheter</SubmitButton>
      </form>

      {state.checkout && (
        <form ref={checkoutRef} method="POST" action={state.checkout.action} hidden>
          {Object.entries(state.checkout.fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
        </form>
      )}
    </>
  );
}
