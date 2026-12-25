"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitFeedbackAction } from "@/app/feedback-actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Textarea } from "@/components/ui/textarea";

const KINDS = [
  { value: "bug", label: "Report a bug" },
  { value: "idea", label: "Suggest a feature" },
  { value: "comment", label: "Comment" },
] as const;

export function FeedbackForm() {
  const [state, action] = useActionState(submitFeedbackAction, undefined);
  const [from, setFrom] = useState("");
  const form = useRef<HTMLFormElement>(null);

  // Remember which screen you came from, so a bug report says where it happened.
  useEffect(() => {
    try {
      const ref = new URL(document.referrer);
      if (ref.origin === window.location.origin && !ref.pathname.includes("/feedback")) setFrom(ref.pathname);
    } catch {
      // No referrer (for example the app was just opened).
    }
  }, []);

  useEffect(() => {
    if (state?.message) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="space-y-4">
      <input type="hidden" name="page" value={from} />
      <fieldset>
        <legend className="sr-only">What are you sending?</legend>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((k, i) => (
            <label key={k.value} className="cursor-pointer">
              <input type="radio" name="kind" value={k.value} defaultChecked={i === 0} className="peer sr-only" />
              <span className="inline-flex h-9 items-center rounded-full border border-hairline bg-surface px-4 text-sm transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-contrast peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {k.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="feedback-message" className="block text-sm font-medium">
          What happened, or what would you like?
        </label>
        <Textarea
          id="feedback-message"
          name="message"
          required
          rows={6}
          maxLength={2000}
          placeholder="For a bug: what you tapped, what you expected and what happened instead."
        />
      </div>

      <FormError message={state?.error} />
      {state?.message ? (
        <p role="status" className="text-sm text-resolved">
          {state.message}
        </p>
      ) : null}
      <SubmitButton pendingText="Sending">Send</SubmitButton>
    </form>
  );
}
