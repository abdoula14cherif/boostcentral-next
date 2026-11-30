"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type FormState } from "../actions";
import { Field } from "../field";
import { FormMessage } from "../form-message";
import { SubmitButton } from "../submit-button";

const initialState: FormState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, initialState);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">Connexion</h1>
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={next} />
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" />
        <FormMessage state={state} />
        <SubmitButton>Se connecter</SubmitButton>
      </form>
      <Link href="/auth/forgot-password" className="text-sm text-nuit/60 underline">
        Mot de passe oublié ?
      </Link>
      <p className="text-sm text-nuit/60">
        Pas encore de compte ?{" "}
        <Link href="/auth/register" className="font-medium text-nuit underline">
          Créer un compte
        </Link>
      </p>
    </main>
  );
}
