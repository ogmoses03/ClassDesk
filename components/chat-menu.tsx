"use client";

import { useEffect, useRef, useState } from "react";
import { MoreVertical } from "lucide-react";

// The three-dot menu in a chat header. Closes when you tap outside it or press Escape.
export function ChatMenu({ children, label = "More options" }: { children: React.ReactNode; label?: string }) {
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
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-contrast shadow-[0_12px_24px_-12px_rgba(31,58,110,0.7)] transition-transform active:scale-95"
      >
        <MoreVertical size={20} aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 z-40 w-64 space-y-1 rounded-2xl border border-hairline bg-surface p-2 shadow-[0_18px_40px_-18px_rgba(20,22,28,0.35)]"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

// A row inside the menu. Use as the className of a link or button.
export const menuItemClass =
  "block w-full rounded-xl px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-accent-tint";
