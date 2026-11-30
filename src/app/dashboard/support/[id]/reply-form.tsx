"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { replyAction, type SupportState } from "../actions";

const initialState: SupportState = {};

export function ReplyForm({ ticketId }: { ticketId: string }) {
  const [state, action] = useActionState(replyAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={ticketId} />
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Ta réponse
        <textarea
          name="message"
          required
          rows={3}
          maxLength={2000}
          className="w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
        />
      </label>
      <FormMessage state={state} />
      <SubmitButton>Envoyer</SubmitButton>
    </form>
  );
}
