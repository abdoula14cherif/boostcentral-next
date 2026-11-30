"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { networkLabel } from "@/components/network-icon";
import { createProofAction, type CatalogState } from "../catalog-actions";

const initialState: CatalogState = {};

const INPUT =
  "w-full rounded-lg border border-brume bg-white px-3.5 py-2.5 text-base text-nuit placeholder:text-nuit/40 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";

const FILE =
  "w-full rounded-lg border border-brume bg-white px-3 py-2.5 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-cobalt/10 file:px-3 file:py-1.5 file:font-semibold file:text-cobalt";

export function ProofForm({ networks }: { networks: string[] }) {
  const [state, action] = useActionState(createProofAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Titre
        <input name="title" required maxLength={120} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Description (facultative)
        <textarea name="description" rows={2} maxLength={500} className={INPUT} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Réseau
        <select name="network" defaultValue="" className={INPUT}>
          <option value="">Aucun</option>
          {networks.map((network) => (
            <option key={network} value={network}>
              {networkLabel(network)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Image « avant » (JPEG, PNG ou WebP, 2 Mo maximum)
        <input name="before" type="file" accept="image/jpeg,image/png,image/webp" required className={FILE} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-nuit/70">
        Image « après »
        <input name="after" type="file" accept="image/jpeg,image/png,image/webp" required className={FILE} />
      </label>
      <FormMessage state={state} />
      <SubmitButton>Publier la preuve</SubmitButton>
    </form>
  );
}
