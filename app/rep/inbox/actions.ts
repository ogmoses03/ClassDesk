"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanBanner, cleanId, dbMessage, safePath } from "@/lib/safe";

// One-tap closing from the inbox: resolved, answered on the Notice Board, or answered in the FAQs.
export async function closeInquiryAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const reason = String(formData.get("reason") ?? "resolved");
  const back = String(formData.get("back") ?? "/rep/inbox");

  const supabase = await createClient();
  const { error } = await supabase.rpc("close_inquiry", { p_inquiry_id: id, p_reason: reason });

  revalidatePath("/rep/inbox");
  revalidatePath("/rep/overview");

  const checked = safePath(back, "/rep/inbox");
  const safeBack = checked.startsWith("/rep/inbox") ? checked : "/rep/inbox";
  if (error) redirect(`${safeBack}${safeBack.includes("?") ? "&" : "?"}error=${encodeURIComponent(dbMessage(error))}`);
}
