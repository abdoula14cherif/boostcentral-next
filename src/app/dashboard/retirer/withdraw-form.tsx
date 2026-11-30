"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { MIN_WITHDRAWAL, WITHDRAWAL_METHODS } from "@/lib/affiliate";
import { formatInteger } from "@/lib/format";
import { withdrawAction, type WithdrawState } from "./actions";

const initialState: WithdrawState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function WithdrawForm({ canUseBalance }: { canUseBalance: boolean }) {
  const [state, action] = useActionState(withdrawAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      {canUseBalance && (
        <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
          Retirer depuis
          <select name="source" defaultValue="earnings" className={INPUT}>
            <option value="earnings">Mes gains de vente</option>
            <option value="balance">Mon solde principal (revendeur)</option>
          </select>
        </label>
      )}

      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Montant (minimum {formatInteger(MIN_WITHDRAWAL)} FCFA)
        <input name="amount" required inputMode="numeric" autoComplete="off" className={INPUT} />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Moyen de paiement
        <select name="method" required defaultValue="" className={INPUT}>
          <option value="" disabled>
            Choisir…
          </option>
          {Object.entries(WITHDRAWAL_METHODS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Numéro de réception
        <input name="number" required inputMode="tel" autoComplete="tel" placeholder="+237…" className={INPUT} />
      </label>

      <FormMessage state={state} />
      <SubmitButton>Demander le retrait</SubmitButton>
    </form>
  );
}
