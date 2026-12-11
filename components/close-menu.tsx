"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Check, ChevronDown, Megaphone } from "lucide-react";
import { closeInquiryAction } from "@/app/rep/inbox/actions";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { reason: "resolved", title: "Resolved", hint: "Close it without a reply", icon: Check },
  { reason: "notice", title: "Answered in Notices", hint: "Points the student to Updates", icon: Megaphone },
  { reason: "faq", title: "Answered in FAQs", hint: "Points the student to the FAQs", icon: BookOpen },
];

// One tidy button that holds all three ways of closing a conversation.
export function CloseMenu({ inquiryId, back }: { inquiryId: string; back: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("touchstart", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("touchstart", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-hairline bg-surface px-4 text-sm font-medium transition-colors hover:bg-accent-tint"
      >
        <Check size={16} aria-hidden="true" className="text-resolved" />
        Close
        <ChevronDown size={14} aria-hidden="true" className={cn("text-muted transition-transform", open && "rotate-180")} />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-3rem))] rounded-2xl border border-hairline bg-surface p-1.5 shadow-[0_18px_40px_-18px_rgba(20,22,28,0.35)]"
        >
          {OPTIONS.map(({ reason, title, hint, icon: Icon }) => (
            <form key={reason} action={closeInquiryAction}>
              <input type="hidden" name="id" value={inquiryId} />
              <input type="hidden" name="reason" value={reason} />
              <input type="hidden" name="back" value={back} />
              <button
                type="submit"
                role="menuitem"
                className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-accent-tint"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-tint text-accent">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium">{title}</span>
                  <span className="block text-sm text-muted">{hint}</span>
                </span>
              </button>
            </form>
          ))}
        </div>
      ) : null}
    </div>
  );
}
