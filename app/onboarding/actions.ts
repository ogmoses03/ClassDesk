"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { dbMessage } from "@/lib/safe";

// The database function checks everything (email confirmed, class code valid,
// matric number not already used) and returns a plain-language error if not.
export async function completeOnboardingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const fullName = String(formData.get("full_name") ?? "");
  const matric = String(formData.get("matric_number") ?? "");
  const classCode = String(formData.get("class_code") ?? "");
  const phone = String(formData.get("phone_number") ?? "");
  const reg = String(formData.get("reg_number") ?? "");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("complete_onboarding", {
    p_full_name: fullName,
    p_matric_number: matric,
    p_class_code: classCode,
    p_phone_number: phone,
    p_reg_number: reg,
  });

  if (error) return { error: dbMessage(error) };
  // The database sends back a short message (and counts the attempt) when the class code or details are not accepted.
  if (typeof data === "string" && data) return { error: data.slice(0, 200) };
  redirect("/");
}

export async function rejoinAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const classCode = String(formData.get("class_code") ?? "");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rejoin_with_code", { p_class_code: classCode });

  if (error) return { error: dbMessage(error) };
  if (typeof data === "string" && data) return { error: data.slice(0, 200) };
  redirect("/");
}
