"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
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
        <div id="contact-details" className="mt-3 rounded-xl border border-hairline bg-surface p-4">
          {contact ? (
            <dl className="divide-y divide-hairline">
              <div className="flex items-baseline justify-between gap-4 pb-2">
                <dt className="text-sm text-muted">Full name</dt>
                <dd className="text-right font-medium">{contact.full_name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2">
                <dt className="text-sm text-muted">Phone number</dt>
                <dd className="flex items-center gap-2 text-right font-medium">
                  {contact.phone_number ? (
                    <>
                      <a href={`tel:${contact.phone_number}`} className="text-accent underline underline-offset-4">
                        {contact.phone_number}
                      </a>
                      <CopyButton text={contact.phone_number} />
                    </>
                  ) : (
                    <span className="text-muted">Not added yet</span>
                  )}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 pt-2">
                <dt className="text-sm text-muted">Department</dt>
                <dd className="text-right font-medium">
                  {contact.department}, Part {contact.level}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted">Details are not available.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
