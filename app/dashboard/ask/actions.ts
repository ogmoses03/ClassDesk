"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { deriveSubject } from "@/lib/format";
import type { FormState } from "@/lib/types";
import { dbMessage } from "@/lib/safe";

// The database function enforces the real rules (open-question limit, blocks,
// verified rep exists). We only check lengths here to give friendly messages.
export async function submitInquiryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const recipient = String(formData.get("recipient") ?? "");
  const topic = String(formData.get("topic") ?? "");
  const details = String(formData.get("details") ?? "").trim();

  if (details.length < 5) return { error: "Write your question so your rep can answer properly." };
  if (details.length > 2000) return { error: "Keep your question under 2000 characters." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_inquiry", {
    p_recipient: recipient,
    p_topic: topic,
    p_subject: deriveSubject(details),
    p_details: details,
  });

  if (error) return { error: dbMessage(error) };

  revalidatePath("/dashboard/ask");
  return { message: "Sent." };
}
