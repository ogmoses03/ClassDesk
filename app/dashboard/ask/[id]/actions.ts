"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { cleanBanner, cleanId, dbMessage, safePath } from "@/lib/safe";

export async function followUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = cleanId(formData.get("id"));
  const body = String(formData.get("body") ?? "").trim();

  if (body.length < 1) return { error: "Write your follow-up first." };
  if (body.length > 2000) return { error: "Keep your follow-up under 2000 characters." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("student_followup", { p_inquiry_id: id, p_body: body });
  if (error) return { error: dbMessage(error) };

  revalidatePath(`/dashboard/ask/${id}`);
  return { message: "Follow-up sent. Your rep has been notified." };
}

export async function resolveInquiryAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));

  const supabase = await createClient();
  const { error } = await supabase.rpc("resolve_inquiry", { p_inquiry_id: id });
  if (error) redirect(`/dashboard/ask/${id}?error=${encodeURIComponent(dbMessage(error))}`);

  revalidatePath(`/dashboard/ask/${id}`);
  revalidatePath("/dashboard/ask");
  redirect(`/dashboard/ask/${id}`);
}
