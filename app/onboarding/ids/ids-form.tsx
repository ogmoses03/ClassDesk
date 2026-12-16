"use client";

import { useActionState } from "react";
import { setIdsAction } from "./actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { IdFields } from "@/app/onboarding/forms";

export function IdsForm() {
  const [state, action] = useActionState(setIdsAction, undefined);
  return (
    <form action={action} className="space-y-6">
      <IdFields />
      <FormError message={state?.error} />
      <SubmitButton pendingText="Saving">Save and continue</SubmitButton>
    </form>
  );
}
