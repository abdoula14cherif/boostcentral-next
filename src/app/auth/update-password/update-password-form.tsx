"use client";

import { useActionState } from "react";
import { updatePassword, type FormState } from "../actions";
import { Field } from "../field";
import { FormMessage } from "../form-message";
import { SubmitButton } from "../submit-button";

const initialState: FormState = {};

export function UpdatePasswordForm() {
  const [state, action] = useActionState(updatePassword, initialState);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">Nouveau mot de passe</h1>
      <form action={action} className="flex flex-col gap-4">
        <Field label="Nouveau mot de passe" name="password" type="password" autoComplete="new-password" />
        <Field label="Confirmation" name="confirm" type="password" autoComplete="new-password" />
        <FormMessage state={state} />
        <SubmitButton>Mettre à jour</SubmitButton>
      </form>
    </main>
  );
}
