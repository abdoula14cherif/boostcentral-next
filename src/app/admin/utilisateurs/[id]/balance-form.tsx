"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { adjustBalanceAction, type AdminState } from "../../actions";

const initialState: AdminState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function BalanceForm({ userId }: { userId: string }) {
  const [state, action] = useActionState(adjustBalanceAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="userId" value={userId} />
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Montant (FCFA, négatif pour retirer)
        <input name="delta" required inputMode="numeric" placeholder="Ex : 1000 ou -500" className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Motif (obligatoire, enregistré dans le journal)
        <input name="reason" required maxLength={200} className={INPUT} />
      </label>
      <FormMessage state={state} />
      <SubmitButton>Appliquer</SubmitButton>
    </form>
  );
}
