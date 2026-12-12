"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Send, Smile } from "lucide-react";
import type { FormState } from "@/lib/types";
import { FormError } from "@/components/form-error";

const EMOJI = ["🙂", "😊", "👍", "🙏", "🙌", "✅", "❓", "📚", "📅", "📝", "😅", "🤝"];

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

// The rounded message box: an emoji button, a text area that grows as you type, and a round send button.
// Must be rendered inside a <form>. The optional "top" slot holds small controls above the text.
export function ComposerBox({
  name = "body",
  placeholder = "Type message here...",
  rows = 1,
  maxLength = 2000,
  top,
  leading,
}: {
  name?: string;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  top?: React.ReactNode;
  // When given, this replaces the emoji button (used for the "send to" control in the student chat).
  leading?: React.ReactNode;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);

  const insertEmoji = (emoji: string) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    el.setRangeText(emoji, start, end, "end");
    el.focus();
    // Let the auto-grow and any listeners know the text changed.
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };

  return (
    <div className="rounded-3xl border border-hairline bg-surface focus-within:border-accent">
      {top}
      {!leading && emojiOpen ? (
        <div role="group" aria-label="Emoji" className="flex flex-wrap gap-1 px-3 pt-3">
          {EMOJI.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => insertEmoji(emoji)}
              className="flex size-9 items-center justify-center rounded-full text-xl hover:bg-accent-tint"
            >
              {emoji}
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex items-end gap-1 p-2">
        {leading ?? (
          <button
            type="button"
            aria-label="Add an emoji"
            aria-expanded={emojiOpen}
            onClick={() => setEmojiOpen((o) => !o)}
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-accent-tint"
          >
            <Smile size={22} aria-hidden="true" />
          </button>
        )}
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
          className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-1 py-2.5 text-[16px] text-ink outline-none placeholder:text-muted/70"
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
    if (!state?.message) return;
    const box = formRef.current?.querySelector("textarea");
    if (box) {
      box.value = "";
      box.style.height = "auto";
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="id" value={inquiryId} />
      <ComposerBox placeholder={placeholder} />
      <FormError message={state?.error} />
    </form>
  );
}
