"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/types";
import type { ScopeOption } from "@/lib/rep";
import { ANNOUNCEMENT_CATEGORIES, CATEGORY_LABEL } from "@/lib/labels";
import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { ScopeAudience, type DepartmentOption } from "@/components/scope-audience";
import { SubmitButton } from "@/components/submit-button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export interface AnnouncementInitial {
  id: string;
  title: string;
  body: string;
  category: string;
  is_urgent: boolean;
  is_pinned: boolean;
}

export function AnnouncementForm({
  action,
  options,
  departments = [],
  initial,
  submitLabel,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  options?: ScopeOption[];
  departments?: DepartmentOption[];
  initial?: AnnouncementInitial;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-5">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      {options ? <ScopeAudience options={options} departments={departments} /> : null}

      <div className="space-y-1.5">
        <label htmlFor="category" className="block text-sm font-medium">
          Category
        </label>
        <Select id="category" name="category" defaultValue={initial?.category ?? "general"}>
          {ANNOUNCEMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABEL[c]}
            </option>
          ))}
        </Select>
      </div>

      <Field id="title" label="Title" defaultValue={initial?.title} maxLength={150} required autoComplete="off" />

      <div className="space-y-1.5">
        <label htmlFor="body" className="block text-sm font-medium">
          Notice
        </label>
        <Textarea id="body" name="body" defaultValue={initial?.body} maxLength={5000} required className="min-h-40" />
      </div>

      <div className="space-y-2">
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" name="is_urgent" defaultChecked={initial?.is_urgent} className="size-5 accent-[var(--accent)]" />
          <span>Mark as urgent</span>
        </label>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" name="is_pinned" defaultChecked={initial?.is_pinned} className="size-5 accent-[var(--accent)]" />
          <span>Pin to the top</span>
        </label>
      </div>

      <FormError message={state?.error} />
      <SubmitButton pendingText="Saving">{submitLabel}</SubmitButton>
    </form>
  );
}
