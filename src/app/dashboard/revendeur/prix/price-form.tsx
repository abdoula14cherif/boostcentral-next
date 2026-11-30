"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { savePriceAction, type ResellerState } from "../actions";

const initialState: ResellerState = {};

type PriceFormProps = { serviceId: string; minPer1000: number; currentPer1000: number | null };

export function PriceForm({ serviceId, minPer1000, currentPer1000 }: PriceFormProps) {
  const [state, action] = useActionState(savePriceAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="serviceId" value={serviceId} />
      <div className="flex gap-2">
        <input
          name="price"
          required
          inputMode="decimal"
          defaultValue={currentPer1000 ?? ""}
          placeholder={`Min ${minPer1000}`}
          aria-label="Ton prix pour 1 000"
          className="min-w-0 flex-1 rounded-lg border border-brume bg-white px-3 py-2 text-base tabular-nums text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20"
        />
        <button
          type="submit"
          className="rounded-lg bg-cobalt px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0052cc]"
        >
          Enregistrer
        </button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
