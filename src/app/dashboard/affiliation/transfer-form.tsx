"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { transferEarningsAction, type AffiliateState } from "./actions";

const initialState: AffiliateState = {};

function Submit({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-cobalt transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? "Transfert…" : "Ajouter à mon solde"}
    </button>
  );
}

export function TransferForm({ disabled }: { disabled: boolean }) {
  const [state, action] = useActionState(transferEarningsAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-2">
      <div>
        <Submit disabled={disabled} />
      </div>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-white">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm font-medium text-white">
          {state.success}
        </p>
      )}
    </form>
  );
}
