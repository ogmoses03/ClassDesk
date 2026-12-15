"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanId, dbMessage } from "@/lib/safe";

function done(error?: string): never {
  revalidatePath("/admin/moderation");
  redirect(error ? `/admin/moderation?error=${encodeURIComponent(error)}` : "/admin/moderation");
}

export async function liftBlockAction(formData: FormData): Promise<void> {
  const studentId = cleanId(formData.get("student_id"));
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_block", { p_student_id: studentId, p_days: 0 });
  done(error ? dbMessage(error) : undefined);
}

export async function extendBlockAction(formData: FormData): Promise<void> {
  const studentId = cleanId(formData.get("student_id"));
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_block", { p_student_id: studentId, p_days: 7 });
  done(error ? dbMessage(error) : undefined);
}

export async function decideTransferAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const approve = formData.get("decision") === "approve";
  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_transfer", { p_request_id: id, p_approve: approve });
  done(error ? dbMessage(error) : undefined);
}
