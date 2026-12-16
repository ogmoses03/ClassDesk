"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Lightbulb, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface Suggestion {
  kind: "faq" | "notice";
  id: string;
  title: string;
  snippet: string;
  topic: string;
}

const MIN_CHARS = 14;
const MIN_WORDS = 3;

// A small card that pops up above the message box when what you are typing looks like something
// that is already answered in the FAQs or in a posted update. It never blocks sending.
export function AnswerNudge({ text }: { text: string }) {
  const [results, setResults] = useState<Suggestion[]>([]);
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const latest = useRef(0);

  useEffect(() => {
    const trimmed = text.trim();
    // A cleared or sent message resets things, so the next question can be checked again.
    if (trimmed === "") {
      setDismissed(false);
      setOpen(null);
    }
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    if (trimmed.length < MIN_CHARS || words < MIN_WORDS) {
      setResults([]);
      return;
    }

    const request = ++latest.current;
    const timer = setTimeout(async () => {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("suggest_answers", { p_text: trimmed.slice(0, 300) });
      if (request !== latest.current || error) return;
      setResults((data ?? []) as Suggestion[]);
    }, 600);
    return () => clearTimeout(timer);
  }, [text]);

  if (dismissed || results.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="cd-pop max-h-64 overflow-y-auto rounded-2xl border border-hairline bg-surface p-3 shadow-[0_16px_40px_-16px_rgba(20,30,60,0.45)]"
    >
      <div className="flex items-center gap-2">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-tint text-accent">
          <Lightbulb size={15} aria-hidden="true" />
        </span>
        <p className="flex-1 text-sm font-medium">This may already be answered</p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-accent-tint"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <ul className="mt-1.5 space-y-0.5">
        {results.map((r) => {
          const key = `${r.kind}-${r.id}`;
          const expanded = open === key;
          return (
            <li key={key}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : key)}
                className="flex w-full items-start gap-2 rounded-xl px-2 py-1.5 text-left hover:bg-accent-tint"
              >
                <span className="mt-0.5 shrink-0 rounded-full bg-accent-tint px-2 py-0.5 text-[11px] font-semibold text-accent">
                  {r.kind === "faq" ? "FAQ" : "Update"}
                </span>
                <span className="min-w-0 flex-1 text-sm">{r.title}</span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={cn("mt-0.5 shrink-0 text-muted transition-transform", expanded && "rotate-180")}
                />
              </button>
              {expanded ? (
                <div className="px-2 pb-2 pt-1 text-sm text-muted">
                  <p className="whitespace-pre-line">{r.snippet}</p>
                  <Link
                    href={r.kind === "faq" ? "/dashboard/faqs" : "/dashboard"}
                    className="mt-1.5 inline-block font-medium text-accent underline underline-offset-4"
                  >
                    {r.kind === "faq" ? "Open FAQs" : "Open Updates"}
                  </Link>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
