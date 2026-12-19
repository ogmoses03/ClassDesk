"use client";

import { useActionState } from "react";
import Link from "next/link";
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

export function JoinForm({ defaultName }: { defaultName?: string }) {
  const [state, action] = useActionState(completeOnboardingAction, undefined);

  return (
    <form action={action} className="mt-8 space-y-6">
      <Field id="full_name" label="Full name" autoComplete="name" defaultValue={defaultName} required />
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
      <p className="text-center text-xs text-muted">
        By joining you agree to the <Link href="/terms" className="underline underline-offset-4">Terms</Link> and{" "}
        <Link href="/privacy" className="underline underline-offset-4">Privacy Policy</Link>.
      </p>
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
