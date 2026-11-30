"use client";

import { useActionState } from "react";
import { FormMessage } from "@/app/auth/form-message";
import { SubmitButton } from "@/app/auth/submit-button";
import type { ApiKey } from "@/services/api-keys";
import { updateKeyAction, type ApiKeyState } from "./actions";
import { KeySettingsFields } from "./key-settings-fields";

const initialState: ApiKeyState = {};

export function KeySettingsForm({ apiKey }: { apiKey: ApiKey }) {
  const [state, action] = useActionState(updateKeyAction, initialState);

  return (
    <form action={action} className="mt-4 flex flex-col gap-4">
      <input type="hidden" name="id" value={apiKey.id} />
      <KeySettingsFields
        defaults={{
          name: apiKey.name,
          rateLimit: apiKey.rate_limit_per_minute,
          dailyLimit: apiKey.daily_spend_limit,
          allowedIps: apiKey.allowed_ips,
        }}
      />
      <FormMessage state={state} />
      <SubmitButton>Enregistrer</SubmitButton>
    </form>
  );
}
