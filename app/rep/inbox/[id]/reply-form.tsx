"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { replyAction } from "./actions";
import { ComposerBox } from "@/components/chat-composer";
import { FormError } from "@/components/form-error";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ReplyForm({ inquiryId, subject }: { inquiryId: string; subject: string }) {
  const [state, action] = useActionState(replyAction, undefined);
  const [publish, setPublish] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.message) {
      formRef.current?.reset();
      setPublish(false);
    }
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <input type="hidden" name="id" value={inquiryId} />

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-hairline bg-surface p-3 has-[:checked]:border-accent has-[:checked]:bg-accent-tint">
        <input
          type="checkbox"
          name="publish"
          checked={publish}
          onChange={(e) => setPublish(e.target.checked)}
          className="mt-1 accent-[var(--accent)]"
        />
        <span>
          <span className="block font-medium">Also publish to the FAQ</span>
          <span className="block text-sm text-muted">
            One answer for the whole class. The student&apos;s name is never shown, and this conversation is marked
            resolved.
          </span>
        </span>
      </label>

      {publish ? (
        <div className="space-y-3 rounded-lg border border-hairline bg-surface p-3">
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

      <ComposerBox placeholder="Write your reply" />
      <FormError message={state?.error} />
    </form>
  );
}
