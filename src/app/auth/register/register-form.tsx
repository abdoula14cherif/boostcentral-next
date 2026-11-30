"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register, type FormState } from "../actions";
import { Field } from "../field";
import { FormMessage } from "../form-message";
import { SubmitButton } from "../submit-button";

const initialState: FormState = {};

type RegisterFormProps = { refCode: string; resellerSlug: string };

export function RegisterForm({ refCode, resellerSlug }: RegisterFormProps) {
  const [state, action] = useActionState(register, initialState);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">Créer un compte</h1>
      <form action={action} className="flex flex-col gap-4">
        <input type="hidden" name="reseller" value={resellerSlug} />
        <Field label="Nom complet" name="fullName" autoComplete="name" />
        <Field label="Pays" name="country" autoComplete="country-name" />
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Mot de passe" name="password" type="password" autoComplete="new-password" />
        <Field label="Code de parrainage (facultatif)" name="refCode" required={false} defaultValue={refCode} />
        <FormMessage state={state} />
        <SubmitButton>Créer mon compte</SubmitButton>
      </form>
      <p className="text-sm text-nuit/60">
        Déjà inscrit ?{" "}
        <Link href="/auth/login" className="font-medium text-nuit underline">
          Se connecter
        </Link>
      </p>
    </main>
  );
}
