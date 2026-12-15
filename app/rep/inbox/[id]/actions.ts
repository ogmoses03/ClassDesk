"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { cleanBanner, cleanId, dbMessage, safePath } from "@/lib/safe";

export async function replyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = cleanId(formData.get("id"));
  const body = String(formData.get("body") ?? "").trim();
  const publish = formData.get("publish") === "on";
  const faqQuestion = String(formData.get("faq_question") ?? "").trim();
  const faqAnswer = String(formData.get("faq_answer") ?? "").trim() || body;

  if (body.length < 1) return { error: "Write a reply first." };
  if (body.length > 2000) return { error: "Keep the reply under 2000 characters." };
  if (publish && faqQuestion.length < 3) return { error: "Add a question for the FAQ (at least 3 characters)." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("reply_to_inquiry", {
    p_inquiry_id: id,
    p_body: body,
    p_publish: publish,
    p_faq_question: publish ? faqQuestion : null,
    p_faq_answer: publish ? faqAnswer : null,
  });
  if (error) return { error: dbMessage(error) };

  revalidatePath("/rep/overview");
  revalidatePath("/rep/inbox");
  revalidatePath(`/rep/inbox/${id}`);
  return { message: "Sent." };
}

export async function resolveAsRepAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.rpc("resolve_inquiry", { p_inquiry_id: id });
  if (error) redirect(`/rep/inbox/${id}?error=${encodeURIComponent(dbMessage(error))}`);

  revalidatePath("/rep/overview");
  revalidatePath("/rep/inbox");
  redirect("/rep/inbox");
}

export async function flagStudentAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const studentId = cleanId(formData.get("student_id"));
  const reason = String(formData.get("reason") ?? "").trim();

  const supabase = await createClient();
  const { error } = await supabase.rpc("flag_student", { p_student_id: studentId, p_reason: reason || null });
  if (error) redirect(`/rep/inbox/${id}?error=${encodeURIComponent(dbMessage(error))}`);

  redirect(`/rep/inbox/${id}?flagged=1`);
}

// Closes the conversation (resolved, answered on the Notice Board, or answered in the FAQs) and returns to the inbox.
export async function closeAndReturnAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const reason = String(formData.get("reason") ?? "resolved");

  const supabase = await createClient();
  const { error } = await supabase.rpc("close_inquiry", { p_inquiry_id: id, p_reason: reason });
  if (error) redirect(`/rep/inbox/${id}?error=${encodeURIComponent(dbMessage(error))}`);

  revalidatePath("/rep/overview");
  revalidatePath("/rep/inbox");
  redirect("/rep/inbox");
}
