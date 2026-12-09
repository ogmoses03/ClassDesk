"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { submitInquiryAction } from "./actions";
import { createClient } from "@/lib/supabase/client";
import type { Faq } from "@/lib/types";
import { TOPICS, TOPIC_LABEL } from "@/lib/labels";
import { ComposerBox } from "@/components/chat-composer";
import { ChatDock } from "@/components/chat-dock";
import { FaqItem } from "@/components/faq-item";
import { FormError } from "@/components/form-error";
import { cn } from "@/lib/utils";

export interface RepInfo {
  name: string;
  mode: "active" | "busy" | "quiet";
  autoReply: string | null;
}

const MODE_LABEL = { active: "Active", busy: "In class", quiet: "Quiet hours" } as const;

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "R") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

// Turns what the student typed into a loose search: the first few meaningful words, joined with "or".
function toSearchQuery(text: string) {
  const words = Array.from(new Set(text.toLowerCase().match(/[a-z0-9]{4,}/g) ?? [])).slice(0, 8);
  return words.join(" or ");
}

// The whole "Ask a rep" screen: a chat header with the rep's name, the history of past
// conversations (passed in as children), and a message box pinned to the bottom.
export function AskRoom({
  classRep,
  facultyRep,
  blockedMessage,
  openCount,
  openLimit,
  hasHistory,
  children,
}: {
  classRep: RepInfo | null;
  facultyRep: RepInfo | null;
  blockedMessage: string | null;
  openCount: number;
  openLimit: number;
  hasHistory: boolean;
  children: React.ReactNode;
}) {
  const [state, action] = useActionState(submitInquiryAction, undefined);
  const [recipient, setRecipient] = useState<"class_rep" | "faculty_rep">(
    !classRep && facultyRep ? "faculty_rep" : "class_rep",
  );
  const [topic, setTopic] = useState("general");
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState<Faq[]>([]);
  const formRef = useRef<HTMLFormElement>(null);

  const rep = recipient === "class_rep" ? classRep : facultyRep;
  const tag = recipient === "class_rep" ? "Class Rep" : "Faculty Rep";

  // Like any chat, open at the latest message.
  useEffect(() => {
    if (hasHistory) window.scrollTo({ top: document.documentElement.scrollHeight });
  }, [hasHistory]);

  // After sending, clear the box and scroll down to the new conversation.
  useEffect(() => {
    if (!state?.message) return;
    const box = formRef.current?.querySelector("textarea");
    if (box) {
      box.value = "";
      box.style.height = "auto";
    }
    setText("");
    setSuggestions([]);
    const timer = setTimeout(
      () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" }),
      400,
    );
    return () => clearTimeout(timer);
  }, [state]);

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

  const pills = [
    { value: "class_rep" as const, label: "Class Rep", available: Boolean(classRep) },
    { value: "faculty_rep" as const, label: "Faculty Rep", available: Boolean(facultyRep) },
  ];

  return (
    <div>
      <header className="flex items-center gap-3 border-b border-hairline pb-4">
        <div
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent font-serif text-lg font-semibold text-accent-contrast"
        >
          {rep ? initials(rep.name) : recipient === "class_rep" ? "CR" : "FR"}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="truncate font-serif text-xl font-semibold">{rep?.name ?? tag}</h1>
            {rep ? (
              <span className="rounded-full bg-accent-tint px-2.5 py-0.5 text-xs font-medium text-accent">{tag}</span>
            ) : null}
          </div>
          <p className="mt-0.5 flex items-center gap-2 text-sm text-muted">
            <span
              aria-hidden="true"
              className={cn("inline-block size-2 rounded-full", rep?.mode === "active" ? "bg-resolved" : "bg-muted/60")}
            />
            {rep ? MODE_LABEL[rep.mode] : "No verified rep yet"}
          </p>
        </div>
      </header>

      {rep && rep.mode === "quiet" ? (
        <p className="mt-3 rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-muted">
          {rep.autoReply ?? "On quiet hours. You can still send your question and it will be answered when they are back."}
        </p>
      ) : null}
      {rep && rep.mode === "busy" ? (
        <p className="mt-3 rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-muted">
          In class right now. You can still send your question, and replies may take a little longer.
        </p>
      ) : null}

      <div className="mt-5">
        {children}

        {suggestions.length > 0 ? (
          <section aria-live="polite" className="mt-6 space-y-3 rounded-lg border border-accent/30 bg-accent-tint p-4">
            <div>
              <h2 className="font-serif text-lg font-semibold">These answers might help</h2>
              <p className="text-sm text-muted">Check them before you send your question.</p>
            </div>
            {suggestions.map((s) => (
              <FaqItem key={s.id} question={s.question} answer={s.answer} topic={s.topic} scope={s.scope_type} />
            ))}
          </section>
        ) : null}
      </div>

      <ChatDock>
        {blockedMessage ? (
          <p role="status" className="text-center text-sm text-muted">
            {blockedMessage}
          </p>
        ) : (
          <form
            ref={formRef}
            action={action}
            className="space-y-2"
            onInput={(e) => {
              if (e.target instanceof HTMLTextAreaElement) setText(e.target.value);
            }}
          >
            <ComposerBox
              name="details"
              placeholder={`Message your ${tag}`}
              top={
                <div className="flex flex-wrap items-center gap-2 px-3 pt-3">
                  <div
                    role="radiogroup"
                    aria-label="Who should answer?"
                    className="inline-flex rounded-full border border-hairline p-0.5"
                  >
                    {pills.map((p) => (
                      <label
                        key={p.value}
                        title={p.available ? undefined : "No verified rep yet"}
                        className={cn(
                          "cursor-pointer rounded-full px-3 py-1 text-sm text-muted has-[:checked]:bg-accent has-[:checked]:text-accent-contrast has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                          !p.available && "cursor-not-allowed opacity-50",
                        )}
                      >
                        <input
                          type="radio"
                          name="recipient"
                          value={p.value}
                          checked={recipient === p.value}
                          disabled={!p.available}
                          onChange={() => setRecipient(p.value)}
                          className="sr-only"
                        />
                        {p.label}
                      </label>
                    ))}
                  </div>

                  <label className="relative inline-flex h-8 items-center gap-1 rounded-full border border-hairline px-3 text-sm text-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
                    {TOPIC_LABEL[topic]}
                    <ChevronDown size={14} aria-hidden="true" />
                    <select
                      name="topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      aria-label="Topic"
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0 text-[16px]"
                    >
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {TOPIC_LABEL[t]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              }
            />
            <FormError message={state?.error} />
            {openCount > 0 ? (
              <p className="px-1 text-xs text-muted">
                {openCount} of {openLimit} open conversations
              </p>
            ) : null}
          </form>
        )}
      </ChatDock>
    </div>
  );
}
