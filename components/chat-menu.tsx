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
        className="flex size-10 items-center justify-center rounded-full hover:bg-accent-tint"
      >
        <MoreVertical size={20} aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-11 z-40 w-64 space-y-1 rounded-xl border border-hairline bg-surface p-2"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

// A row inside the menu. Use as the className of a link or button.
export const menuItemClass =
  "block w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-accent-tint";
