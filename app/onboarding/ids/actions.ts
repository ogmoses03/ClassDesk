"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { dbMessage } from "@/lib/safe";

// One-time fix for accounts whose number is missing or in the old format.
// The database checks the pattern and refuses to change a number that is already correct.
export async function setIdsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("set_student_id", {
    p_id: String(formData.get("matric_number") ?? ""),
  });
  if (error) return { error: dbMessage(error) };
  if (typeof data === "string" && data) return { error: data.slice(0, 200) };
  redirect("/");
}
