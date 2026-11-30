"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { setBanAction, type AdminState } from "../../actions";

const initialState: AdminState = {};

export function BanForm({ userId, banned }: { userId: string; banned: boolean }) {
  const [state, action] = useActionState(setBanAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="banned" value={banned ? "false" : "true"} />
      {!banned && (
        <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
          Raison de la suspension
          <input
            name="reason"
            maxLength={200}
            className="w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
          />
        </label>
      )}
      <FormMessage state={state} />
      <button
        type="submit"
        className={`rounded-lg px-4 py-3 font-semibold transition-colors ${
          banned ? "bg-valide text-white hover:opacity-90" : "border border-brume text-red-700 hover:bg-red-50"
        }`}
      >
        {banned ? "Réactiver le compte" : "Suspendre le compte"}
      </button>
    </form>
  );
}
