"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanId, dbMessage } from "@/lib/safe";

// Permanently deletes a student's account (for example, someone using another student's matric number).
// The matric and phone number become free again. The Super Admin must type DELETE to confirm.
export async function deleteStudentAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") {
    redirect(`/admin/students?error=${encodeURIComponent("Type DELETE to confirm.")}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_delete_student", { p_student_id: id });
  if (error) redirect(`/admin/students?error=${encodeURIComponent(dbMessage(error))}`);

  revalidatePath("/admin/students");
  redirect("/admin/students?deleted=1");
}
