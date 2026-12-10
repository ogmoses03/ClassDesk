"use client";

import { useActionState } from "react";
import { requestRepAccessAction } from "./actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Select } from "@/components/ui/select";

export function RepAccessForm() {
  const [state, action] = useActionState(requestRepAccessAction, undefined);

  return (
    <form action={action} className="space-y-3">
      <Select name="role" defaultValue="class_rep" aria-label="Role you are requesting">
        <option value="class_rep">Class Rep</option>
        <option value="assistant_rep">Assistant Class Rep</option>
        <option value="faculty_rep">Faculty Rep</option>
      </Select>
      <FormError message={state?.error} />
      {state?.message ? <p className="text-sm text-resolved">{state.message}</p> : null}
      <SubmitButton pendingText="Sending">Request access</SubmitButton>
    </form>
  );
}
