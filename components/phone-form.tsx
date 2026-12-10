"use client";

import { useActionState } from "react";
import { setPhoneAction } from "@/app/onboarding/phone/actions";
import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";

export function PhoneForm({ next, label = "Phone number" }: { next?: string; label?: string }) {
  const [state, action] = useActionState(setPhoneAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <Field
        id="phone_number"
        label={label}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        hint="For example 0803 123 4567. Other students and reps cannot see it."
      />
      <FormError message={state?.error} />
      {state?.message ? <p className="text-sm text-resolved">{state.message}</p> : null}
      <SubmitButton pendingText="Saving">Save phone number</SubmitButton>
    </form>
  );
}
