"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronUp, Moon } from "lucide-react";
import { submitInquiryAction } from "./actions";
import { RECIPIENT_LABEL, TOPICS, TOPIC_LABEL, type Recipient } from "@/lib/labels";
import { ChatHeader } from "@/components/chat-header";
import { ChatMenu, menuItemClass } from "@/components/chat-menu";
import { ChatScreen } from "@/components/chat-screen";
import { ComposerBox } from "@/components/chat-composer";
import { AnswerNudge } from "@/components/answer-nudge";
import { FormError } from "@/components/form-error";
import { cn } from "@/lib/utils";

export interface RepInfo {
  name: string;
  mode: "active" | "busy" | "quiet";
  autoReply: string | null;
}

const MODE_LABEL = { active: "Active", busy: "In class", quiet: "Quiet hours" } as const;
const SHORT: Record<Recipient, string> = { class_rep: "CR", assistant_rep: "AR", faculty_rep: "FR" };
const PILL_LABEL: Record<Recipient, string> = {
  class_rep: "Class Rep",
  assistant_rep: "Assistant",
  faculty_rep: "Faculty Rep",
};

// The whole "Ask a rep" screen. Switching between the Class Rep, the Assistant and the Faculty Rep
// swaps the header and the history, so each person's conversations stay separate.
export function AskRoom({
  reps,
  history,
  historyCounts,
  blockedMessage,
  openCount,
  openLimit,
}: {
  reps: Record<Recipient, RepInfo | null>;
  history: Record<Recipient, React.ReactNode>;
  historyCounts: Record<Recipient, number>;
  blockedMessage: string | null;
  openCount: number;
  openLimit: number;
}) {
  const [state, action] = useActionState(submitInquiryAction, undefined);
  const firstAvailable = (["class_rep", "assistant_rep", "faculty_rep"] as const).find((r) => reps[r]) ?? "class_rep";
  const [recipient, setRecipient] = useState<Recipient>(firstAvailable);
  const [topic, setTopic] = useState("general");
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [text, setText] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const rep = reps[recipient];
  const tag = RECIPIENT_LABEL[recipient];

  // After sending, clear the box. The new message appears in the history when the page refreshes.
  useEffect(() => {
    if (!state?.message) return;
    const box = formRef.current?.querySelector("textarea");
    if (box) {
      box.value = "";
      box.style.height = "auto";
    }
    setText("");
    setOptionsOpen(false);
  }, [state]);

  const header = (
    <ChatHeader
      backHref="/dashboard"
      backLabel="Go back"
      name={rep?.name ?? tag}
      tag={rep ? tag : undefined}
      subtitle={
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn("inline-block size-2 rounded-full", rep?.mode === "active" ? "bg-resolved" : "bg-muted/60")}
          />
          {rep ? MODE_LABEL[rep.mode] : "No verified rep yet"}
        </span>
      }
      actions={
        <ChatMenu>
          <Link href="/dashboard/faqs" className={menuItemClass} role="menuitem">
            Open FAQs (Frequently Asked Questions)
          </Link>
          <Link href="/dashboard/notifications" className={menuItemClass} role="menuitem">
            Notifications
          </Link>
        </ChatMenu>
      }
    />
  );

  // Only the note the rep wrote stays on screen while you scroll. The status itself is in the header.
  const floating =
    rep && rep.mode === "quiet" && rep.autoReply ? (
      <span className="flex items-start gap-2">
        <Moon size={16} aria-hidden="true" className="mt-0.5 shrink-0 opacity-80" />
        <span className="line-clamp-3">{rep.autoReply}</span>
      </span>
    ) : null;

  const footer = blockedMessage ? (
    <p role="status" className="text-center text-sm text-muted">
      {blockedMessage}
    </p>
  ) : (
    <form
      ref={formRef}
      action={action}
      className="space-y-2"
      onInput={(e) => {
        if (e.target instanceof HTMLTextAreaElement) {
          setText(e.target.value);
          setOptionsOpen(false);
        }
      }}
      onFocusCapture={(e) => {
        // Tapping the message box (which brings up the keyboard) tucks the options away.
        if (e.target instanceof HTMLTextAreaElement) setOptionsOpen(false);
      }}
    >
      <input type="hidden" name="recipient" value={recipient} />
      <input type="hidden" name="topic" value={topic} />
      <ComposerBox
        name="details"
        placeholder={`Message your ${tag}...`}
        leading={
          <button
            type="button"
            aria-expanded={optionsOpen}
            aria-label={`Sending to ${tag}, topic ${TOPIC_LABEL[topic]}. Change`}
            onClick={() => setOptionsOpen((o) => !o)}
            className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-accent-tint pl-3.5 pr-2.5 text-sm font-semibold text-accent"
          >
            {SHORT[recipient]}
            <ChevronUp size={14} aria-hidden="true" className={cn("transition-transform", optionsOpen && "rotate-180")} />
          </button>
        }
        top={
          optionsOpen ? (
            <div className="space-y-3 border-b border-hairline px-3 pb-3 pt-3">
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted">Send to</p>
                <div role="radiogroup" aria-label="Who should answer?" className="flex flex-wrap gap-1.5">
                  {(["class_rep", "assistant_rep", "faculty_rep"] as const).map((value) => {
                    const available = Boolean(reps[value]);
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={recipient === value}
                        disabled={!available}
                        title={available ? undefined : "No verified rep yet"}
                        onClick={() => setRecipient(value)}
                        className={cn(
                          "h-8 rounded-full border px-3 text-sm transition-colors",
                          recipient === value
                            ? "border-accent bg-accent text-accent-contrast"
                            : "border-hairline bg-surface text-muted hover:bg-accent-tint",
                          !available && "cursor-not-allowed opacity-50",
                        )}
                      >
                        {PILL_LABEL[value]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-medium text-muted">Topic</p>
                <div role="radiogroup" aria-label="Topic" className="flex flex-wrap gap-1.5">
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={topic === t}
                      onClick={() => setTopic(t)}
                      className={cn(
                        "h-8 rounded-full border px-3 text-sm transition-colors",
                        topic === t
                          ? "border-accent bg-accent text-accent-contrast"
                          : "border-hairline bg-surface text-muted hover:bg-accent-tint",
                      )}
                    >
                      {TOPIC_LABEL[t]}
                    </button>
                  ))}
                </div>
              </div>

              {openCount > 0 ? (
                <p className="text-xs text-muted">
                  {openCount} of {openLimit} open conversations
                </p>
              ) : null}
            </div>
          ) : null
        }
      />
      <FormError message={state?.error} />
    </form>
  );

  return (
    <ChatScreen
      header={header}
      footer={footer}
      floating={floating}
      overlay={<AnswerNudge text={text} />}
      scrollKey={`${recipient}-${historyCounts[recipient]}`}
    >
      {history[recipient]}
    </ChatScreen>
  );
}
