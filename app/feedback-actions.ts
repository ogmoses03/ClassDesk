"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { dbMessage } from "@/lib/safe";

// Sends a bug report, idea or comment to the ClassDesk admin.
export async function submitFeedbackAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const kind = String(formData.get("kind") ?? "");
  const message = String(formData.get("message") ?? "").trim();
  const page = String(formData.get("page") ?? "").slice(0, 200);

  if (!["bug", "idea", "comment"].includes(kind)) return { error: "Choose what you are sending." };
  if (message.length < 5) return { error: "Please write a few words so we can understand." };
  if (message.length > 2000) return { error: "Please keep it under 2000 characters." };

  const userAgent = (await headers()).get("user-agent") ?? undefined;
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_feedback", { p_kind: kind, p_message: message, p_page: page || null, p_user_agent: userAgent });
  if (error) return { error: dbMessage(error) };

  return { message: "Thank you. Your message was sent to the ClassDesk admin." };
}
