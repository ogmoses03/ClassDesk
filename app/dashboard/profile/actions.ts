"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";

export async function requestRepAccessAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const role = String(formData.get("role") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.rpc("request_rep_access", { p_role: role });
  if (error) return { error: error.message };

  revalidatePath("/dashboard/profile");
  return { message: "Request sent. The Super Admin will review it and you will get a notification." };
}
