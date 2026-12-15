"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { cleanId, dbMessage } from "@/lib/safe";

// Sends a message in a faculty rep and class rep chat. There are no limits on how many.
export async function sendRepMessageAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const classId = cleanId(formData.get("id"));
  const body = String(formData.get("body") ?? "").trim();

  if (body.length < 1) return { error: "Write a message first." };
  if (body.length > 2000) return { error: "Keep the message under 2000 characters." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("send_rep_message", { p_class_id: classId, p_body: body });
  if (error) return { error: dbMessage(error) };

  revalidatePath(`/rep/team/${classId}`);
  revalidatePath("/rep/team");
  return { message: "Sent." };
}
