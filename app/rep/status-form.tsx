"use client";

import { startTransition, useActionState, useState } from "react";
import { setStatusAction } from "./actions";
import { FormError } from "@/components/form-error";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { formatUntil } from "@/lib/format";

const OPTIONS = [
  { value: "active", label: "Active", hint: "Students see you are available." },
  { value: "busy", label: "In class or busy", hint: "Students can still ask and see that replies may take longer." },
  { value: "quiet", label: "Quiet hours", hint: "Students can still ask and see your note. You get no alerts." },
] as const;

const DURATIONS = [
  { value: "none", label: "Until I change it" },
  { value: "30", label: "For 30 minutes" },
  { value: "60", label: "For 1 hour" },
  { value: "120", label: "For 2 hours" },
  { value: "240", label: "For 4 hours" },
  { value: "next7", label: "Until 7:00 am" },
  { value: "custom", label: "Pick a time" },
] as const;

export function StatusForm({
  currentMode,
  currentReply,
  currentUntil,
}: {
  currentMode: string;
  currentReply: string;
  currentUntil: string | null;
}) {
  const [state, action, pending] = useActionState(setStatusAction, undefined);
  const [mode, setMode] = useState(currentMode);
  const [duration, setDuration] = useState("none");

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

      {mode !== "active" ? (
        <div className="space-y-1.5">
          <label htmlFor="duration" className="block text-sm font-medium">
            Switch back to Active
          </label>
          <select
            id="duration"
            name="duration"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            className="h-11 w-full rounded-md border border-hairline bg-surface px-3 text-[16px] text-ink"
          >
            {DURATIONS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
          {duration === "custom" ? (
            <Input type="datetime-local" name="until_custom" required aria-label="Date and time you will be active again" />
          ) : null}
          {currentUntil && currentMode !== "active" ? (
            <p className="text-sm text-muted">Right now: switches back to Active at {formatUntil(currentUntil)}.</p>
          ) : null}
        </div>
      ) : null}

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
