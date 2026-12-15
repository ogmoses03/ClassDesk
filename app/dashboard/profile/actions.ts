"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { dbMessage } from "@/lib/safe";

export async function requestRepAccessAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const role = String(formData.get("role") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.rpc("request_rep_access", { p_role: role });
  if (error) return { error: dbMessage(error) };

  revalidatePath("/dashboard/profile");
  return { message: "Request sent. The Super Admin will review it and you will get a notification." };
}

// Permanently deletes the signed-in person's account after they type DELETE to confirm.
export async function deleteAccountAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") {
    return { error: "Type DELETE to confirm." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: dbMessage(error) };

  try {
    await supabase.auth.signOut();
  } catch {
    // The account is already gone, so there is nothing left to sign out of.
  }
  redirect("/login?deleted=1");
}
