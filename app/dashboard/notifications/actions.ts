"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanId, safePath } from "@/lib/safe";

export async function markAllReadAction() {
  const supabase = await createClient();
  await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);
  revalidatePath("/dashboard", "layout");
  revalidatePath("/rep", "layout");
  revalidatePath("/admin", "layout");
}

// Tapping a notification marks it read, then takes the person to the right screen.
export async function openNotificationAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));

  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .select("link_path")
    .maybeSingle();

  revalidatePath("/dashboard", "layout");
  revalidatePath("/rep", "layout");
  revalidatePath("/admin", "layout");

  // The link comes from our own database, but only ever follow paths inside the app.
  const link = (data as { link_path: string | null } | null)?.link_path ?? "";
  redirect(safePath(link, "/dashboard/notifications"));
}

function pathMatches(pathname: string, link: string) {
  if (pathname === link) return true;
  // Broad links like "/dashboard" only count when you are on exactly that page.
  if (link === "/dashboard" || link === "/rep" || link === "/") return false;
  return pathname.startsWith(`${link}/`);
}

// When you open the screen a notification points to, it has been attended to, so it stops counting.
export async function clearForPathAction(pathname: string): Promise<void> {
  if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.endsWith("/notifications")) return;

  const supabase = await createClient();
  const { data } = await supabase.from("notifications").select("id, link_path").eq("is_read", false);
  const ids = ((data ?? []) as { id: string; link_path: string | null }[])
    .filter((n) => n.link_path && pathMatches(pathname, n.link_path))
    .map((n) => n.id);
  if (ids.length === 0) return;

  await supabase.from("notifications").update({ is_read: true }).in("id", ids);
  revalidatePath("/dashboard", "layout");
  revalidatePath("/rep", "layout");
  revalidatePath("/admin", "layout");
}
