"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type FormState } from "../actions";
import { Field } from "../field";
import { FormMessage } from "../form-message";
import { SubmitButton } from "../submit-button";

const initialState: FormState = {};

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, initialState);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">Mot de passe oublié</h1>
      <form action={action} className="flex flex-col gap-4">
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <FormMessage state={state} />
        <SubmitButton>Envoyer le lien</SubmitButton>
      </form>
      <Link href="/auth/login" className="text-sm text-nuit/60 underline">
        Retour à la connexion
      </Link>
    </main>
  );
}
