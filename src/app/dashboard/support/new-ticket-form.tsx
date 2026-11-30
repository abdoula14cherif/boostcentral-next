"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { createTicketAction, type SupportState } from "./actions";

const initialState: SupportState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function NewTicketForm() {
  const [state, action] = useActionState(createTicketAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Sujet
        <input name="subject" required maxLength={120} placeholder="Ex : Ma commande n’a pas démarré" className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Message
        <textarea
          name="message"
          required
          rows={5}
          maxLength={2000}
          placeholder="Explique ton problème. Pense à indiquer le numéro de commande si besoin."
          className={INPUT}
        />
      </label>
      <FormMessage state={state} />
      <SubmitButton>Envoyer au support</SubmitButton>
    </form>
  );
}
