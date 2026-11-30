"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { sendNewsletterAction, type MailState } from "../mail-actions";

const initialState: MailState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function NewsletterForm({ recipients }: { recipients: number }) {
  const [state, action] = useActionState(sendNewsletterAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Sujet
        <input name="subject" required maxLength={120} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Message
        <textarea name="body" required rows={8} maxLength={5000} className={INPUT} />
        <span className="text-xs font-normal text-nuit/60">
          Texte simple : laisse une ligne vide pour séparer les paragraphes.
        </span>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Adresse du destinataire (envoi individuel seulement)
        <input name="email" type="email" maxLength={254} placeholder="client@exemple.com" className={INPUT} />
      </label>

      <FormMessage state={state} />

      <div className="flex flex-col gap-2">
        <button
          type="submit"
          name="mode"
          value="test"
          className="rounded-lg border border-brume px-4 py-3 font-semibold transition-colors hover:bg-fond"
        >
          M’envoyer un test
        </button>
        <button
          type="submit"
          name="mode"
          value="one"
          className="rounded-lg border border-brume px-4 py-3 font-semibold transition-colors hover:bg-fond"
        >
          Envoyer à l’adresse ci-dessus
        </button>
        <button
          type="submit"
          name="mode"
          value="all"
          className="rounded-lg bg-cobalt px-4 py-3 font-semibold text-white transition-colors hover:bg-[#0052cc]"
        >
          Envoyer à tous ({recipients})
        </button>
      </div>
    </form>
  );
}
