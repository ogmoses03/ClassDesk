"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { cleanId, dbMessage } from "@/lib/safe";

export async function setStatusAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const mode = String(formData.get("mode") ?? "");
  const autoReply = String(formData.get("auto_reply") ?? "").trim();

  if (!["active", "busy", "quiet"].includes(mode)) return { error: "Choose a status." };
  if (autoReply.length > 300) return { error: "Keep the note under 300 characters." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_my_status", {
    p_mode: mode,
    p_auto_reply: mode === "quiet" ? autoReply : null,
  });
  if (error) return { error: dbMessage(error) };

  revalidatePath("/rep/overview");
  return { message: "Status updated." };
}

export async function regenerateCodeAction(formData: FormData): Promise<void> {
  const classId = cleanId(formData.get("class_id"));
  const supabase = await createClient();
  await supabase.rpc("regenerate_class_code", { p_class_id: classId });
  revalidatePath("/rep/overview");
}
