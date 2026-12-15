"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { dbMessage, safePath } from "@/lib/safe";

// Saves the signed-in person's phone number. The database checks and tidies the format.
export async function setPhoneAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const phone = String(formData.get("phone_number") ?? "");
  const next = String(formData.get("next") ?? "");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("set_phone_number", { p_phone: phone });
  if (error) return { error: dbMessage(error) };
  if (typeof data === "string" && data) return { error: data.slice(0, 200) };

  revalidatePath("/dashboard", "layout");
  revalidatePath("/rep", "layout");

  const target = safePath(next, "");
  if (target) redirect(target);
  return { message: "Phone number saved." };
}
