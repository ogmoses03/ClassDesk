"use client";

import { startTransition, useActionState, useState } from "react";
import { setStatusAction } from "./actions";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const OPTIONS = [
  { value: "active", label: "Active", hint: "Students see you are available." },
  { value: "busy", label: "In class or busy", hint: "Students can still ask and see that replies may take longer." },
  { value: "quiet", label: "Quiet hours", hint: "Students can still ask and see your note. You get no alerts." },
] as const;

export function StatusForm({ currentMode, currentReply }: { currentMode: string; currentReply: string }) {
  const [state, action, pending] = useActionState(setStatusAction, undefined);
  const [mode, setMode] = useState(currentMode);

  return (
    <form
      // Sent by hand rather than as a form action, because React empties a form after an action and that
      // put the old status back on screen even though the new one was saved.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-4"
    >
      <fieldset className="space-y-2">
        <legend className="sr-only">Your availability</legend>
        {OPTIONS.map((o) => (
          <label
            key={o.value}
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-hairline bg-surface p-3 has-[:checked]:border-accent has-[:checked]:bg-accent-tint"
          >
            <input
              type="radio"
              name="mode"
              value={o.value}
              checked={mode === o.value}
              onChange={() => setMode(o.value)}
              className="mt-1 accent-[var(--accent)]"
            />
            <span>
              <span className="block font-medium">{o.label}</span>
              <span className="block text-sm text-muted">{o.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {mode === "quiet" ? (
        <div className="space-y-1.5">
          <label htmlFor="auto_reply" className="block text-sm font-medium">
            Note students will see
          </label>
          <Textarea
            id="auto_reply"
            name="auto_reply"
            defaultValue={currentReply}
            maxLength={300}
            className="min-h-20"
            placeholder="I check questions between 6 pm and 8 pm."
          />
        </div>
      ) : null}

      <FormError message={state?.error} />
      {state?.message ? <p className="text-sm text-resolved">{state.message}</p> : null}
      <Button type="submit" width="full" disabled={pending}>
        {pending ? "Saving" : "Save status"}
      </Button>
    </form>
  );
}
