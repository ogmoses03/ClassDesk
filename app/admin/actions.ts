"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanId, dbMessage } from "@/lib/safe";

function friendly(error: { code?: string; message: string }) {
  if (error.message.includes("rep_one_faculty_rep")) return "That faculty already has a Faculty Rep. Remove the current one first.";
  if (error.code === "23505") return "That class already has a Class Rep. Remove the current Class Rep first.";
  return dbMessage(error);
}

export async function decideRepAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const status = formData.get("decision") === "approve" ? "approved" : "rejected";

  const supabase = await createClient();
  const { error } = await supabase.from("rep_assignments").update({ status }).eq("id", id).eq("status", "pending");
  if (error) redirect(`/admin?error=${encodeURIComponent(friendly(error))}`);

  revalidatePath("/admin");
  redirect("/admin");
}

export async function revokeRepAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));

  const supabase = await createClient();
  const { error } = await supabase.from("rep_assignments").update({ status: "revoked" }).eq("id", id).eq("status", "approved");
  if (error) redirect(`/admin?error=${encodeURIComponent(friendly(error))}`);

  revalidatePath("/admin");
  redirect("/admin");
}
