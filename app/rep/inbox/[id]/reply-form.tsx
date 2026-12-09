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
    if (!state?.message) return;
    const box = formRef.current?.querySelector("textarea[name='body']") as HTMLTextAreaElement | null;
    if (box) {
      box.value = "";
      box.style.height = "auto";
    }
    setPublish(false);
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-3">
      <input type="hidden" name="id" value={inquiryId} />

      {publish ? (
        <div className="space-y-3 rounded-2xl border border-hairline bg-surface p-3">
          <p className="text-sm text-muted">
            This publishes one answer for the whole class. The student&apos;s name is never shown, and the conversation
            is marked resolved.
          </p>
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
            <Textarea
              id="faq_answer"
              name="faq_answer"
              maxLength={5000}
              className="min-h-20"
              placeholder="Leave blank to use your reply"
            />
          </div>
        </div>
      ) : null}

      <ComposerBox
        name="body"
        placeholder="Type your reply here..."
        top={
          <div className="px-3 pt-3">
            <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-hairline px-3 text-sm text-muted has-[:checked]:border-accent has-[:checked]:bg-accent-tint has-[:checked]:text-accent">
              <input
                type="checkbox"
                name="publish"
                checked={publish}
                onChange={(e) => setPublish(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              Also publish to the FAQ
            </label>
          </div>
        }
      />
      <FormError message={state?.error} />
    </form>
  );
}
