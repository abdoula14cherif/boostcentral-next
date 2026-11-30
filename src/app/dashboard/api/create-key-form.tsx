"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import { CopyButton } from "@/components/copy-button";
import { createKeyAction, type ApiKeyState } from "./actions";
import { KeySettingsFields } from "./key-settings-fields";

const initialState: ApiKeyState = {};

export function CreateKeyForm() {
  const [state, action] = useActionState(createKeyAction, initialState);

  return (
    <div className="flex flex-col gap-5">
      {state.newKey && (
        <div role="status" className="rounded-xl border border-valide/30 bg-valide/10 p-4">
          <p className="font-semibold text-valide">Ta clé est prête</p>
          <p className="mt-1 text-sm text-nuit/80">
            Copie-la maintenant : pour ta sécurité, elle ne sera plus jamais affichée.
          </p>
          <p className="mt-3 break-all rounded-lg bg-white px-3 py-2.5 font-mono text-sm">{state.newKey}</p>
          <div className="mt-3">
            <CopyButton value={state.newKey} label="Copier la clé" tone="solid" />
          </div>
        </div>
      )}

      <form action={action} className="flex flex-col gap-4">
        <KeySettingsFields />
        {!state.newKey && <FormMessage state={state} />}
        <SubmitButton>Créer la clé</SubmitButton>
      </form>
    </div>
  );
}
