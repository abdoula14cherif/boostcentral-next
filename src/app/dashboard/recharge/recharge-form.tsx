"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { formatInteger } from "@/lib/format";
import { MIN_RECHARGE_FCFA } from "@/lib/validation/recharge";
import { initiateRecharge, type RechargeState } from "./actions";

const PRESETS = [1000, 2000, 5000, 10000, 25000];
const initialState: RechargeState = {};

export function RechargeForm() {
  const [state, action] = useActionState(initiateRecharge, initialState);
  const [amount, setAmount] = useState("");
  const checkoutRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.checkout) checkoutRef.current?.submit();
  }, [state.checkout]);

  return (
    <>
      <form action={action} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="recharge-amount" className="text-sm font-medium text-nuit/70">
            Montant à recharger (FCFA)
          </label>
          <input
            id="recharge-amount"
            name="amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            required
            placeholder={`Minimum ${formatInteger(MIN_RECHARGE_FCFA)}`}
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))}
            className="rounded-xl border border-brume bg-white px-4 py-3.5 font-display text-2xl font-bold tabular-nums placeholder:text-base placeholder:font-normal placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
          />
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium tabular-nums transition-colors ${
                  amount === String(preset)
                    ? "border-cobalt bg-cobalt/10 text-cobalt"
                    : "border-brume text-nuit/70 hover:border-nuit/40"
                }`}
              >
                {formatInteger(preset)}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
          Code promo (facultatif)
          <input
            name="promoCode"
            autoComplete="off"
            autoCapitalize="characters"
            className="rounded-xl border border-brume bg-white px-4 py-3 text-base uppercase text-nuit placeholder:normal-case placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
            placeholder="Ex : BIENVENUE10"
          />
        </label>

        <FormMessage state={state} />
        <SubmitButton>Payer avec SoleasPay</SubmitButton>
        <p className="text-sm text-nuit/60">
          Après le paiement, ton solde est crédité dès que la recharge est validée.
        </p>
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
