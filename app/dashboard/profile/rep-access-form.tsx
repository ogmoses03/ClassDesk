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
      <div className="space-y-1.5">
        <label htmlFor="role" className="block text-sm font-medium">
          I am applying to be a
        </label>
        <Select id="role" name="role" defaultValue="class_rep">
          <option value="class_rep">Class Rep (for my department and part)</option>
          <option value="assistant_rep">Assistant Class Rep</option>
          <option value="faculty_rep">Faculty Rep (for the whole faculty)</option>
        </Select>
      </div>
      <FormError message={state?.error} />
      {state?.message ? <p className="text-sm text-resolved">{state.message}</p> : null}
      <SubmitButton pendingText="Sending">Request access</SubmitButton>
    </form>
  );
}
