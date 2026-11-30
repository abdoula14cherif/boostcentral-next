"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import type { AdminOrder } from "@/services/admin";
import { updateOrderAction, type AdminState } from "../actions";

const initialState: AdminState = {};

const STATUS_OPTIONS = [
  { value: "en_attente", label: "En attente" },
  { value: "en_cours", label: "En cours" },
  { value: "termine", label: "Terminée" },
  { value: "refuse", label: "Refusée (rembourse le client)" },
];

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3 py-2 text-sm text-nuit focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function OrderForm({ order }: { order: AdminOrder }) {
  const [state, action] = useActionState(updateOrderAction, initialState);
  const known = STATUS_OPTIONS.some((option) => option.value === order.statut);

  return (
    <form action={action} className="flex flex-col gap-3 border-t border-brume pt-3">
      <input type="hidden" name="orderId" value={order.id} />
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-nuit/70">
          Statut
          <select name="status" defaultValue={known ? order.statut : "en_cours"} className={INPUT}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-nuit/70">
          Progression (%)
          <input name="progress" inputMode="numeric" defaultValue={order.progression ?? 0} className={INPUT} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-xs font-medium text-nuit/70">
        Message visible par le client
        <textarea name="noteClient" rows={2} maxLength={500} defaultValue={order.note_client ?? ""} className={INPUT} />
      </label>
      <FormMessage state={state} />
      <SubmitButton>Enregistrer</SubmitButton>
    </form>
  );
}
