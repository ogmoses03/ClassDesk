"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteAccountAction } from "@/app/dashboard/profile/actions";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// A deliberate, two-step way to delete an account: open the section, then type DELETE.
export function DeleteAccount() {
  const [state, action] = useActionState(deleteAccountAction, undefined);
  const [text, setText] = useState("");

  return (
    <details className="group rounded-2xl border border-urgent/25 bg-surface p-4">
      <summary className="flex cursor-pointer list-none items-center gap-3 text-urgent [&::-webkit-details-marker]:hidden">
        <span className="flex size-9 items-center justify-center rounded-xl bg-urgent/10">
          <Trash2 size={18} aria-hidden="true" />
        </span>
        <span className="font-medium">Delete my account</span>
      </summary>

      <form action={action} className="mt-4 space-y-3">
        <p className="text-sm text-muted">
          This permanently deletes your profile, your conversations and your notifications. Notices and replies you
          posted as a rep stay, shown as from a former rep. You can sign up again later.
        </p>
        <Input
          name="confirm"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type DELETE to confirm"
          autoCapitalize="characters"
          autoComplete="off"
          aria-label="Type DELETE to confirm"
        />
        <FormError message={state?.error} />
        <Button
          type="submit"
          disabled={text.trim() !== "DELETE"}
          className="w-full bg-urgent text-accent-contrast shadow-none hover:bg-urgent/90"
        >
          Delete my account permanently
        </Button>
      </form>
    </details>
  );
}
