"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { cleanId, dbMessage } from "@/lib/safe";
import { formatUntil } from "@/lib/format";

// Works out when busy or quiet hours should end, from what the rep chose.
// Quick choices count from the server's clock (so a wrong phone clock cannot cause trouble).
// "Pick a time" is read as Nigerian time (UTC+1, no daylight saving).
function untilFrom(duration: string, custom: string): Date | null | "invalid" {
  const minutes = Number(duration);
  if ([30, 60, 120, 240].includes(minutes)) return new Date(Date.now() + minutes * 60_000);

  if (duration === "next7") {
    const lagosNow = new Date(Date.now() + 3_600_000);
    const day = lagosNow.getUTCHours() < 7 ? 0 : 1;
    // 7:00 am in Nigeria is 06:00 UTC.
    return new Date(Date.UTC(lagosNow.getUTCFullYear(), lagosNow.getUTCMonth(), lagosNow.getUTCDate() + day, 6, 0, 0));
  }

  if (duration === "custom") {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(custom)) return "invalid";
    const when = new Date(`${custom}:00+01:00`);
    return Number.isNaN(when.getTime()) ? "invalid" : when;
  }
  return null; // "Until I change it"
}

export async function setStatusAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const mode = String(formData.get("mode") ?? "");
  const autoReply = String(formData.get("auto_reply") ?? "").trim();
  const duration = String(formData.get("duration") ?? "none");
  const custom = String(formData.get("until_custom") ?? "");

  if (!["active", "busy", "quiet"].includes(mode)) return { error: "Choose a status." };
  if (autoReply.length > 300) return { error: "Keep the note under 300 characters." };

  let until: Date | null = null;
  if (mode !== "active") {
    const picked = untilFrom(duration, custom);
    if (picked === "invalid") return { error: "Pick the date and time when you will be active again." };
    until = picked;
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_my_status", {
    p_mode: mode,
    p_auto_reply: mode === "quiet" ? autoReply : null,
    p_until: until ? until.toISOString() : null,
  });
  if (error) return { error: dbMessage(error) };

  revalidatePath("/rep/overview");
  return {
    message: until
      ? `Status updated. You will be Active again at ${formatUntil(until.toISOString())}.`
      : "Status updated.",
  };
}

export async function regenerateCodeAction(formData: FormData): Promise<void> {
  const classId = cleanId(formData.get("class_id"));
  const supabase = await createClient();
  await supabase.rpc("regenerate_class_code", { p_class_id: classId });
  revalidatePath("/rep/overview");
}
