"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { findScope, getRepContext, scopeOptions } from "@/lib/rep";
import { ANNOUNCEMENT_CATEGORIES } from "@/lib/labels";
import type { FormState } from "@/lib/types";
import { cleanId, dbMessage } from "@/lib/safe";

function readFields(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    body: String(formData.get("body") ?? "").trim(),
    category: String(formData.get("category") ?? "general"),
    is_urgent: formData.get("is_urgent") === "on",
    is_pinned: formData.get("is_pinned") === "on",
  };
}

function validate(f: ReturnType<typeof readFields>): string | null {
  if (f.title.length < 3) return "Give the notice a title (at least 3 characters).";
  if (f.title.length > 150) return "Keep the title under 150 characters.";
  if (f.body.length < 1) return "Write the notice.";
  if (f.body.length > 5000) return "Keep the notice under 5000 characters.";
  if (!(ANNOUNCEMENT_CATEGORIES as readonly string[]).includes(f.category)) return "Choose a category.";
  return null;
}

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/rep/overview");
  revalidatePath("/rep/announcements");
}

export async function createAnnouncementAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const fields = readFields(formData);
  const problem = validate(fields);
  if (problem) return { error: problem };

  const { assignments } = await getRepContext();
  const scope = findScope(scopeOptions(assignments), String(formData.get("scope") ?? ""));
  if (!scope) return { error: "Choose where to post." };

  // A Faculty Rep can post to the whole faculty, or only to the departments they choose.
  const audience = String(formData.get("audience") ?? "all");
  const departmentIds = formData.getAll("department_ids").map((v) => cleanId(v)).filter(Boolean).slice(0, 50);
  let scopeType: string = scope.scope_type;
  let departments: string[] | null = null;
  if (scope.scope_type === "faculty" && audience === "departments") {
    if (departmentIds.length === 0) return { error: "Choose at least one department." };
    scopeType = "departments";
    departments = departmentIds;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("announcements").insert({
    scope_type: scopeType,
    class_id: scope.class_id,
    faculty_id: scope.faculty_id,
    department_ids: departments,
    ...fields,
  });
  if (error) return { error: dbMessage(error) };

  refresh();
  redirect("/rep/announcements");
}

export async function updateAnnouncementAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = cleanId(formData.get("id"));
  const fields = readFields(formData);
  const problem = validate(fields);
  if (problem) return { error: problem };

  const supabase = await createClient();
  const { data, error } = await supabase.from("announcements").update(fields).eq("id", id).select("id");
  if (error) return { error: dbMessage(error) };
  if (!data || data.length === 0) return { error: "You cannot edit this notice." };

  refresh();
  redirect("/rep/announcements");
}

export async function togglePinAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const currentlyPinned = formData.get("pinned") === "true";
  const supabase = await createClient();
  await supabase.from("announcements").update({ is_pinned: !currentlyPinned }).eq("id", id);
  refresh();
}

export async function deleteAnnouncementAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("announcements").delete().eq("id", id);
  refresh();
}
