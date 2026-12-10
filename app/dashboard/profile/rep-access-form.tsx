"use client";

import { useActionState } from "react";
import { requestRepAccessAction } from "./actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Select } from "@/components/ui/select";

const ROLE_OPTIONS: Record<string, string> = {
  class_rep: "Class Rep",
  assistant_rep: "Assistant Class Rep",
  faculty_rep: "Faculty Rep",
};

// Only roles that are still open are offered.
export function RepAccessForm({ roles }: { roles: string[] }) {
  const [state, action] = useActionState(requestRepAccessAction, undefined);

  if (roles.length === 0) {
    return <p className="text-sm text-muted">All the rep roles for your class and faculty are filled.</p>;
  }

  return (
    <form action={action} className="space-y-3">
      <Select name="role" defaultValue={roles[0]} aria-label="Role you are requesting">
        {roles.map((r) => (
          <option key={r} value={r}>
            {ROLE_OPTIONS[r] ?? r}
          </option>
        ))}
      </Select>
      <FormError message={state?.error} />
      {state?.message ? <p className="text-sm text-resolved">{state.message}</p> : null}
      <SubmitButton pendingText="Sending">Request access</SubmitButton>
    </form>
  );
}
