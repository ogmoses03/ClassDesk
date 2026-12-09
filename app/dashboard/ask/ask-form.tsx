"use client";

import { useActionState, useEffect, useState } from "react";
import { submitInquiryAction } from "./actions";
import { createClient } from "@/lib/supabase/client";
import type { Faq } from "@/lib/types";
import { TOPICS, TOPIC_LABEL } from "@/lib/labels";
import { ComposerBox } from "@/components/chat-composer";
import { FaqItem } from "@/components/faq-item";
import { FormError } from "@/components/form-error";
import { Select } from "@/components/ui/select";

const RECIPIENTS = [
  { value: "class_rep", label: "Class Rep", hint: "Your department and part" },
  { value: "faculty_rep", label: "Faculty Rep", hint: "Faculty-wide matters" },
];

// Turns what the student typed into a loose search: the first few meaningful words, joined with "or".
function toSearchQuery(text: string) {
  const words = Array.from(new Set(text.toLowerCase().match(/[a-z0-9]{4,}/g) ?? [])).slice(0, 8);
  return words.join(" or ");
}

export function AskForm() {
  const [state, action] = useActionState(submitInquiryAction, undefined);
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState<Faq[]>([]);

  // While the student types, look for FAQs that might already answer it.
  useEffect(() => {
    const query = toSearchQuery(text);
    if (!query) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      const supabase = createClient();
      const { data } = await supabase.rpc("search_faqs", { p_query: query });
      setSuggestions((data ?? []) as Faq[]);
    }, 500);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <form action={action} className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Who should answer?</legend>
        <div className="grid grid-cols-2 gap-3">
          {RECIPIENTS.map((r) => (
            <label
              key={r.value}
              className="flex cursor-pointer flex-col gap-0.5 rounded-lg border border-hairline bg-surface p-3 has-[:checked]:border-accent has-[:checked]:bg-accent-tint"
            >
              <span className="flex items-center gap-2 font-medium">
                <input
                  type="radio"
                  name="recipient"
                  value={r.value}
                  defaultChecked={r.value === "class_rep"}
                  className="accent-[var(--accent)]"
                />
                {r.label}
              </span>
              <span className="text-sm text-muted">{r.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="topic" className="block text-sm font-medium">
          Topic
        </label>
        <Select id="topic" name="topic" defaultValue="general">
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {TOPIC_LABEL[t]}
            </option>
          ))}
        </Select>
      </div>

      {suggestions.length > 0 ? (
        <section aria-live="polite" className="space-y-3 rounded-lg border border-accent/30 bg-accent-tint p-4">
          <div>
            <h2 className="font-serif text-lg font-semibold">These answers might help</h2>
            <p className="text-sm text-muted">Check them before you send your question.</p>
          </div>
          {suggestions.map((s) => (
            <FaqItem key={s.id} question={s.question} answer={s.answer} topic={s.topic} scope={s.scope_type} />
          ))}
        </section>
      ) : null}

      <div className="space-y-1.5" onInput={(e) => setText((e.target as HTMLTextAreaElement).value ?? "")}>
        <p className="text-sm font-medium">Your question</p>
        <ComposerBox
          name="details"
          rows={3}
          placeholder="Write your question in one message"
        />
        <p className="text-sm text-muted">Include what your rep needs to answer in one reply.</p>
      </div>

      <FormError message={state?.error} />
    </form>
  );
}
