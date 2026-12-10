"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/types";
import type { ScopeOption } from "@/lib/rep";
import { TOPICS, TOPIC_LABEL } from "@/lib/labels";
import { Field } from "@/components/field";
import { FormError } from "@/components/form-error";
import { ScopeAudience, type DepartmentOption } from "@/components/scope-audience";
import { SubmitButton } from "@/components/submit-button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export interface FaqInitial {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export function FaqForm({
  action,
  options,
  departments = [],
  initial,
  submitLabel,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  options?: ScopeOption[];
  departments?: DepartmentOption[];
  initial?: FaqInitial;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-5">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      {options ? <ScopeAudience options={options} departments={departments} /> : null}

      <div className="space-y-1.5">
        <label htmlFor="topic" className="block text-sm font-medium">
          Topic
        </label>
        <Select id="topic" name="topic" defaultValue={initial?.topic ?? "general"}>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {TOPIC_LABEL[t]}
            </option>
          ))}
        </Select>
      </div>

      <Field id="question" label="Question" defaultValue={initial?.question} maxLength={300} required autoComplete="off" />

      <div className="space-y-1.5">
        <label htmlFor="answer" className="block text-sm font-medium">
          Answer
        </label>
        <Textarea id="answer" name="answer" defaultValue={initial?.answer} maxLength={5000} required className="min-h-40" />
      </div>

      <FormError message={state?.error} />
      <SubmitButton pendingText="Saving">{submitLabel}</SubmitButton>
    </form>
  );
}
