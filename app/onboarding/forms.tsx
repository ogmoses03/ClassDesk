"use client";

import { useActionState } from "react";
import { completeOnboardingAction, rejoinAction } from "./actions";
import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";

// The class code is the one moment of ceremony in the app, so it gets its own large field.
function ClassCodeField() {
  return (
    <div className="space-y-1.5">
      <label htmlFor="class_code" className="block text-sm font-medium">
        Class code
      </label>
      <Input
        id="class_code"
        name="class_code"
        required
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder="SWE3-K7M2QP"
        aria-describedby="class_code-hint"
        className="h-14 text-center font-serif text-2xl font-semibold uppercase tracking-widest placeholder:font-normal placeholder:tracking-normal"
      />
      <p id="class_code-hint" className="text-sm text-muted">
        Your class rep gives you this code. It sets your department and part for you.
      </p>
    </div>
  );
}

// Registration and matric numbers must follow these exact patterns (the database checks them too).
export function IdFields() {
  return (
    <>
      <Field
        id="reg_number"
        label="Registration number"
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={14}
        pattern="[0-9]{12}[A-Za-z]{2}"
        title="12 digits followed by 2 letters, for example 202660833952GD"
        placeholder="202660833952GD"
        required
        hint="12 digits followed by 2 letters. Each registration number can have one account."
      />
      <Field
        id="matric_number"
        label="Matric number"
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={12}
        pattern="[A-Za-z]{3}/[0-9]{4}/[0-9]{3}"
        title="3 letters, the year, then 3 digits, for example CSC/2026/001"
        placeholder="CSC/2026/001"
        required
        hint="3 letters, a slash, the year, a slash, then 3 digits. Each matric number can have one account."
      />
    </>
  );
}

export function JoinForm({ defaultName }: { defaultName?: string }) {
  const [state, action] = useActionState(completeOnboardingAction, undefined);

  return (
    <form action={action} className="mt-8 space-y-6">
      <Field id="full_name" label="Full name" autoComplete="name" defaultValue={defaultName} required />
      <IdFields />
      <Field
        id="phone_number"
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0803 123 4567"
        required
      />
      <ClassCodeField />
      <FormError message={state?.error} />
      <SubmitButton pendingText="Joining">Join my class</SubmitButton>
    </form>
  );
}

export function RejoinForm() {
  const [state, action] = useActionState(rejoinAction, undefined);

  return (
    <form action={action} className="mt-8 space-y-6">
      <ClassCodeField />
      <FormError message={state?.error} />
      <SubmitButton pendingText="Rejoining">Rejoin my class</SubmitButton>
    </form>
  );
}
