"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanId, dbMessage } from "@/lib/safe";

// Marks a message seen or done, and optionally sends the person a short reply (they get a notification).
export async function updateFeedbackAction(formData: FormData): Promise<void> {
  const status = String(formData.get("status") ?? "seen");
  const reply = String(formData.get("reply") ?? "");
  const back = String(formData.get("back") ?? "new");
  const where = ["new", "all", "done"].includes(back) ? back : "new";

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_feedback", {
    p_id: cleanId(formData.get("id")),
    p_status: status,
    p_reply: reply || null,
  });
  if (error) redirect(`/admin/feedback?status=${where}&error=${encodeURIComponent(dbMessage(error))}`);

  revalidatePath("/admin/feedback");
  redirect(`/admin/feedback?status=${where}`);
}
