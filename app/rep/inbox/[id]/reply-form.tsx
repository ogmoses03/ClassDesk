"use client";

import { useActionState, useState } from "react";
import { replyAction } from "./actions";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ReplyForm({ inquiryId, subject }: { inquiryId: string; subject: string }) {
  const [state, action] = useActionState(replyAction, undefined);
  const [publish, setPublish] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={inquiryId} />

      <div className="space-y-1.5">
        <label htmlFor="body" className="block text-sm font-medium">
          Your reply
        </label>
        <Textarea id="body" name="body" maxLength={2000} required />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-hairline bg-surface p-3 has-[:checked]:border-accent has-[:checked]:bg-accent-tint">
        <input
          type="checkbox"
          name="publish"
          checked={publish}
          onChange={(e) => setPublish(e.target.checked)}
          className="mt-1 accent-[var(--accent)]"
        />
        <span>
          <span className="block font-medium">Reply and publish to the FAQ</span>
          <span className="block text-sm text-muted">
            One answer for the whole class. The student&apos;s name is never shown, and this question is marked resolved.
          </span>
        </span>
      </label>

      {publish ? (
        <div className="space-y-4 rounded-lg border border-hairline p-4">
          <div className="space-y-1.5">
            <label htmlFor="faq_question" className="block text-sm font-medium">
              FAQ question
            </label>
            <Input id="faq_question" name="faq_question" defaultValue={subject} maxLength={300} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="faq_answer" className="block text-sm font-medium">
              FAQ answer
            </label>
            <Textarea id="faq_answer" name="faq_answer" maxLength={5000} placeholder="Leave blank to use your reply" />
          </div>
        </div>
      ) : null}

      <FormError message={state?.error} />
      <SubmitButton pendingText="Sending">{publish ? "Send reply and publish" : "Send reply"}</SubmitButton>
    </form>
  );
}
