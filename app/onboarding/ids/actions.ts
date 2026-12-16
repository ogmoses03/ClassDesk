"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { dbMessage } from "@/lib/safe";

// One-time fix for accounts whose registration or matric number is missing or in the old format.
// The database checks the patterns and refuses to change numbers that are already correct.
export async function setIdsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("set_student_ids", {
    p_reg_number: String(formData.get("reg_number") ?? ""),
    p_matric_number: String(formData.get("matric_number") ?? ""),
  });
  if (error) return { error: dbMessage(error) };
  if (typeof data === "string" && data) return { error: data.slice(0, 200) };
  redirect("/");
}
