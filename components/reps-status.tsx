"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { MODE_DOT, StatusPill, type RepMode } from "@/components/status-pill";
import { formatUntil } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface RepSummary {
  key: string;
  role: string;
  names: string;
  mode: RepMode;
  note: string | null;
  // When busy or quiet hours end by themselves.
  until: string | null;
}

// If the time has passed since the page was made, the rep is Active again.
function currentMode(r: RepSummary): RepMode {
  return r.until && new Date(r.until).getTime() <= Date.now() ? "active" : r.mode;
}

// One tidy button in the header. Tap it to see who is available right now.
export function RepsStatus({ reps, askHref }: { reps: RepSummary[]; askHref?: string }) {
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
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-full border border-hairline bg-surface pl-3 pr-2.5 text-sm font-medium transition-colors hover:bg-accent-tint"
      >
        {reps.length > 0 ? (
          <span aria-hidden="true" className="flex -space-x-1">
            {reps.map((r) => (
              <span key={r.key} className={cn("size-2.5 rounded-full ring-2 ring-surface", MODE_DOT[currentMode(r)])} />
            ))}
          </span>
        ) : null}
        Reps status
        <ChevronDown size={14} aria-hidden="true" className={cn("text-muted transition-transform", open && "rotate-180")} />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Reps status"
          className="absolute left-0 top-full z-40 mt-2 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-hairline bg-surface shadow-[0_18px_40px_-18px_rgba(20,22,28,0.35)]"
        >
          <div className="border-b border-hairline px-4 py-3">
            <p className="font-serif text-lg font-semibold">Reps status</p>
            <p className="text-sm text-muted">Who is available right now</p>
          </div>

          {reps.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted">No verified reps yet.</p>
          ) : (
            <ul className="divide-y divide-hairline">
              {reps.map((r) => (
                <li key={r.key} className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={r.names} tone="tint" className="size-10 text-sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{r.names}</p>
                      <p className="text-sm text-muted">{r.role}</p>
                    </div>
                    <StatusPill mode={currentMode(r)} />
                  </div>
                  {currentMode(r) !== "active" && r.until ? (
                    <p className="mt-2 text-xs text-muted">Back around {formatUntil(r.until)}</p>
                  ) : null}
                  {currentMode(r) === "quiet" && r.note ? (
                    <p className="mt-2 rounded-xl bg-paper px-3 py-2 text-sm text-muted">{r.note}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}

          {askHref && reps.length > 0 ? (
            <div className="border-t border-hairline bg-paper px-4 py-3">
              <Link href={askHref} onClick={() => setOpen(false)} className="text-sm font-medium text-accent hover:underline">
                Message a rep
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
