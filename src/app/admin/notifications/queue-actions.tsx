"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { processQueueAction, retryFailedAction, type MailState } from "../mail-actions";

const initialState: MailState = {};

export function QueueActions({ pending, failed }: { pending: number; failed: number }) {
  const [processState, processAction, processing] = useActionState(processQueueAction, initialState);
  const [retryState, retryAction, retrying] = useActionState(retryFailedAction, initialState);

  return (
    <div className="flex flex-col gap-3">
      <form action={processAction}>
        <button
          type="submit"
          disabled={processing || pending === 0}
          className="w-full rounded-lg bg-cobalt px-4 py-3 font-semibold text-white transition-colors hover:bg-[#0052cc] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {processing ? "Envoi en cours…" : "Envoyer un lot (25)"}
        </button>
      </form>
      <FormMessage state={processState} />

      <form action={retryAction}>
        <button
          type="submit"
          disabled={retrying || failed === 0}
          className="w-full rounded-lg border border-brume px-4 py-3 font-semibold transition-colors hover:bg-fond disabled:cursor-not-allowed disabled:opacity-50"
        >
          Relancer les échecs
        </button>
      </form>
      <FormMessage state={retryState} />
    </div>
  );
}
