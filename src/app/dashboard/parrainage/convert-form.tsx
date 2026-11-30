"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import type { FormState } from "@/app/auth/actions";
import { formatInteger } from "@/lib/format";
import { convertPoints } from "./actions";

const initialState: FormState = {};

export function ConvertForm({ points, minimum }: { points: number; minimum: number }) {
  const [state, action] = useActionState(convertPoints, initialState);
  const eligible = points >= minimum;

  return (
    <form action={action} className="flex flex-col gap-3">
      <FormMessage state={state} />
      {eligible ? (
        <SubmitButton>Convertir {formatInteger(points)} points en solde</SubmitButton>
      ) : (
        <p className="text-sm text-nuit/60">
          Il te faut au moins {formatInteger(minimum)} points pour convertir. Tu en as{" "}
          {formatInteger(points)}.
        </p>
      )}
    </form>
  );
}
