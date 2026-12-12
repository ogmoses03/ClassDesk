"use client";

import { useState } from "react";
import { ChevronDown, Phone } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { BackButton } from "@/components/back-button";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/utils";

export interface StudentContact {
  full_name: string;
  phone_number: string | null;
  department: string;
  level: number;
}

// A chat header that shows just a name and department. Tap it to see the person's basic details.
export function ContactHeader({
  backHref,
  backLabel,
  name,
  subtitle,
  contact,
  actions,
}: {
  backHref: string;
  backLabel: string;
  name: string;
  subtitle: string;
  contact: StudentContact | null;
  actions?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center gap-2">
        <BackButton fallbackHref={backHref} label={backLabel} />

        <button
          type="button"
          aria-expanded={open}
          aria-controls="contact-details"
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1 text-left"
        >
          <Avatar name={name} tone="solid" className="size-10 text-base" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-serif text-lg font-semibold">{name}</span>
            <span className="block truncate text-sm text-muted">{subtitle}</span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn("shrink-0 text-muted transition-transform", open && "rotate-180")}
          />
        </button>

        {actions}
      </div>

      {open ? (
        <div id="contact-details" className="mt-4 space-y-3">
          {contact?.phone_number ? (
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:${contact.phone_number}`}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-hairline bg-surface py-3 text-sm text-muted transition-colors hover:bg-accent-tint"
              >
                <Phone size={22} aria-hidden="true" />
                Call
              </a>
              <CopyButton text={contact.phone_number} label="Copy number" variant="tile" />
            </div>
          ) : null}

          {contact ? (
            <dl className="divide-y divide-hairline rounded-2xl border border-hairline bg-surface">
              <div className="flex items-baseline justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-muted">Full name</dt>
                <dd className="text-right font-medium">{contact.full_name}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-muted">Phone number</dt>
                <dd className="text-right font-medium">{contact.phone_number ?? "Not added yet"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-muted">Department</dt>
                <dd className="text-right font-medium">
                  {contact.department}, Part {contact.level}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="rounded-2xl border border-hairline bg-surface px-4 py-3 text-sm text-muted">
              Details are not available.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
