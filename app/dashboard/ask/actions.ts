"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

// The database function enforces the real rules (open-question limit, blocks,
// verified rep exists). We only check lengths here to give friendly messages.
export async function submitInquiryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const recipient = String(formData.get("recipient") ?? "");
  const topic = String(formData.get("topic") ?? "");
  const subject = String(formData.get("subject") ?? "").trim();
  const details = String(formData.get("details") ?? "").trim();

  if (subject.length < 3) return { error: "Give your question a short subject (at least 3 characters)." };
  if (subject.length > 120) return { error: "Keep the subject under 120 characters." };
  if (details.length < 5) return { error: "Add some details so your rep can answer properly." };
  if (details.length > 2000) return { error: "Keep the details under 2000 characters." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_inquiry", {
    p_recipient: recipient,
    p_topic: topic,
    p_subject: subject,
    p_details: details,
  });

  if (error) return { error: error.message };
  redirect(`/dashboard/ask/${data}`);
}
