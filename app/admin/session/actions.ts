"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanId, dbMessage } from "@/lib/safe";

export async function saveDateAction(formData: FormData): Promise<void> {
  const universityId = cleanId(formData.get("university_id"));
  const date = String(formData.get("promotion_date") ?? "");

  const supabase = await createClient();
  const { error } = await supabase
    .from("promotion_settings")
    .update({ promotion_date: date || null })
    .eq("university_id", universityId);

  revalidatePath("/admin/session");
  redirect(error ? `/admin/session?error=${encodeURIComponent(dbMessage(error))}` : "/admin/session?saved=1");
}

export async function promoteNowAction(formData: FormData): Promise<void> {
  const universityId = cleanId(formData.get("university_id"));
  const force = formData.get("force") === "on";

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("promote_all_students", {
    p_university_id: universityId,
    p_force: force,
  });

  revalidatePath("/admin/session");
  if (error) redirect(`/admin/session?error=${encodeURIComponent(dbMessage(error))}`);

  const result = (data ?? {}) as { moved?: number; graduated?: number };
  redirect(`/admin/session?moved=${result.moved ?? 0}&graduated=${result.graduated ?? 0}`);
}
