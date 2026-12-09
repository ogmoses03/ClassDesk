"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function markAllReadAction() {
  const supabase = await createClient();
  await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);
  revalidatePath("/dashboard", "layout");
}

// Tapping a notification marks it read, then takes the person to the right screen.
export async function openNotificationAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");

  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .select("link_path")
    .maybeSingle();

  revalidatePath("/dashboard", "layout");

  // The link comes from our own database, but only ever follow paths inside the app.
  const link = (data as { link_path: string | null } | null)?.link_path ?? "";
  redirect(link.startsWith("/") && !link.startsWith("//") ? link : "/dashboard/notifications");
}
