"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import type { AdminService } from "@/services/admin-catalog";
import { updateServiceAction, type CatalogState } from "../catalog-actions";

const initialState: CatalogState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3 py-2 text-base text-nuit focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

export function ServiceForm({ service }: { service: AdminService }) {
  const [state, action] = useActionState(updateServiceAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4 pt-3">
      <input type="hidden" name="serviceId" value={service.id} />
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Prix de base pour 1 000 (FCFA)
        <input name="pricePer1000" required inputMode="decimal" defaultValue={service.pricePer1000} className={INPUT} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
          Minimum
          <input name="min" required inputMode="numeric" defaultValue={service.min} className={INPUT} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
          Maximum
          <input name="max" required inputMode="numeric" defaultValue={service.max} className={INPUT} />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Description
        <textarea name="description" rows={2} maxLength={500} defaultValue={service.description} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Identifiant du service chez BoostCI
        <input name="providerId" maxLength={40} defaultValue={service.providerId} className={INPUT} />
      </label>
      <label className="flex items-center gap-3 text-sm text-nuit/80">
        <input type="checkbox" name="active" defaultChecked={service.active} className="size-4 accent-[#0066ff]" />
        Service actif (visible et commandable)
      </label>
      <FormMessage state={state} />
      <SubmitButton>Enregistrer</SubmitButton>
    </form>
  );
}
