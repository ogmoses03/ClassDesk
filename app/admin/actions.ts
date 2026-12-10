"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function friendly(error: { code?: string; message: string }) {
  if (error.code === "23505") return "That class already has a Class Rep. Revoke the current Class Rep first.";
  return error.message;
}

export async function decideRepAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const status = formData.get("decision") === "approve" ? "approved" : "rejected";

  const supabase = await createClient();
  const { error } = await supabase.from("rep_assignments").update({ status }).eq("id", id).eq("status", "pending");
  if (error) redirect(`/admin?error=${encodeURIComponent(friendly(error))}`);

  revalidatePath("/admin");
  redirect("/admin");
}

export async function revokeRepAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.from("rep_assignments").update({ status: "revoked" }).eq("id", id).eq("status", "approved");
  if (error) redirect(`/admin?error=${encodeURIComponent(friendly(error))}`);

  revalidatePath("/admin");
  redirect("/admin");
}
