"use client";

import { useActionState } from "react";
import { followUpAction } from "./actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Textarea } from "@/components/ui/textarea";

export function FollowUpForm({ inquiryId }: { inquiryId: string }) {
  const [state, action] = useActionState(followUpAction, undefined);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={inquiryId} />
      <div className="space-y-1.5">
        <label htmlFor="body" className="block text-sm font-medium">
          Your follow-up
        </label>
        <Textarea id="body" name="body" maxLength={2000} required className="min-h-24" />
        <p className="text-sm text-muted">You can send one follow-up per question, so make it count.</p>
      </div>
      <FormError message={state?.error} />
      {state?.message ? <p className="text-sm text-resolved">{state.message}</p> : null}
      <SubmitButton pendingText="Sending">Send follow-up</SubmitButton>
    </form>
  );
}
