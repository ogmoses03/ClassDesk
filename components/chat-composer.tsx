"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Send } from "lucide-react";
import type { FormState } from "@/lib/types";
import { FormError } from "@/components/form-error";

function SendButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={pending ? "Sending" : "Send"}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-contrast transition-colors hover:bg-accent/90 disabled:opacity-60"
    >
      <Send size={20} aria-hidden="true" />
    </button>
  );
}

// The rounded message box: a text area that grows as you type, plus a send button.
// Must be rendered inside a <form>.
export function ComposerBox({
  name = "body",
  placeholder = "Write a message",
  rows = 1,
  maxLength = 2000,
  top,
}: {
  name?: string;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  top?: React.ReactNode;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // When the form is reset after sending, shrink the box back to one line.
  useEffect(() => {
    const form = ref.current?.form;
    const onReset = () => {
      if (ref.current) ref.current.style.height = "auto";
    };
    form?.addEventListener("reset", onReset);
    return () => form?.removeEventListener("reset", onReset);
  }, []);

  return (
    <div className="rounded-2xl border border-hairline bg-surface focus-within:border-accent">
      {top}
      <div className="flex items-end gap-2 p-2">
      <textarea
        ref={ref}
        name={name}
        rows={rows}
        required
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label={placeholder}
        onInput={(e) => {
          const el = e.currentTarget;
          el.style.height = "auto";
          el.style.height = `${el.scrollHeight}px`;
        }}
        className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-[16px] text-ink outline-none placeholder:text-muted/70"
      />
      <SendButton />
      </div>
    </div>
  );
}

// Message box for a student's follow-up in an existing conversation.
export function ChatComposer({
  action,
  inquiryId,
  placeholder,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  inquiryId: string;
  placeholder?: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="id" value={inquiryId} />
      <ComposerBox placeholder={placeholder} />
      <FormError message={state?.error} />
    </form>
  );
}
