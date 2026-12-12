"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Briefcase, GraduationCap, LayoutGrid, ShieldCheck } from "lucide-react";

export interface WorkspaceLink {
  key: "student" | "rep" | "admin";
  href: string;
  label: string;
  hint: string;
}

const ICONS = { student: GraduationCap, rep: Briefcase, admin: ShieldCheck } as const;

// One round button that holds every other place you can go: student view, rep workspace, admin panel.
// It replaces a row of text links, so the header stays slim and nothing gets cut off.
export function WorkspaceSwitch({ links }: { links: WorkspaceLink[] }) {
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

  if (links.length === 0) return null;

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Switch view"
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 items-center justify-center rounded-full border border-hairline bg-surface transition-colors hover:bg-accent-tint"
      >
        <LayoutGrid size={20} aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl border border-hairline bg-surface p-1.5 shadow-[0_18px_40px_-18px_rgba(20,22,28,0.35)]"
        >
          {links.map(({ key, href, label, hint }) => {
            const Icon = ICONS[key];
            return (
              <Link
                key={key}
                href={href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-accent-tint"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-tint text-accent">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium">{label}</span>
                  <span className="block text-sm text-muted">{hint}</span>
                </span>
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
