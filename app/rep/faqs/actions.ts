"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { findScope, getRepContext, scopeOptions } from "@/lib/rep";
import { TOPICS } from "@/lib/labels";
import type { FormState } from "@/lib/types";
import { cleanId, dbMessage } from "@/lib/safe";

function readFields(formData: FormData) {
  return {
    topic: String(formData.get("topic") ?? "general"),
    question: String(formData.get("question") ?? "").trim(),
    answer: String(formData.get("answer") ?? "").trim(),
  };
}

function validate(f: ReturnType<typeof readFields>): string | null {
  if (!(TOPICS as readonly string[]).includes(f.topic)) return "Choose a topic.";
  if (f.question.length < 3) return "Write the question (at least 3 characters).";
  if (f.question.length > 300) return "Keep the question under 300 characters.";
  if (f.answer.length < 1) return "Write the answer.";
  if (f.answer.length > 5000) return "Keep the answer under 5000 characters.";
  return null;
}

function refresh() {
  revalidatePath("/dashboard/faqs");
  revalidatePath("/rep/faqs");
}

export async function createFaqAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const fields = readFields(formData);
  const problem = validate(fields);
  if (problem) return { error: problem };

  const { assignments } = await getRepContext();
  const scope = findScope(scopeOptions(assignments), String(formData.get("scope") ?? ""));
  if (!scope) return { error: "Choose where to publish." };

  // A Faculty Rep can publish to the whole faculty, or only to the departments they choose.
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
  const { error } = await supabase.from("faqs").insert({
    scope_type: scopeType,
    class_id: scope.class_id,
    faculty_id: scope.faculty_id,
    department_ids: departments,
    ...fields,
  });
  if (error) return { error: dbMessage(error) };

  refresh();
  redirect("/rep/faqs");
}

export async function updateFaqAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = cleanId(formData.get("id"));
  const fields = readFields(formData);
  const problem = validate(fields);
  if (problem) return { error: problem };

  const supabase = await createClient();
  const { data, error } = await supabase.from("faqs").update(fields).eq("id", id).select("id");
  if (error) return { error: dbMessage(error) };
  if (!data || data.length === 0) return { error: "You cannot edit this FAQ." };

  refresh();
  redirect("/rep/faqs");
}

export async function toggleArchiveAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const archived = formData.get("archived") === "true";
  const supabase = await createClient();
  await supabase.from("faqs").update({ is_archived: !archived }).eq("id", id);
  refresh();
}

// Moves a FAQ one place up or down among the FAQs of the same class or faculty.
export async function moveFaqAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const direction = String(formData.get("direction") ?? "");

  const supabase = await createClient();
  const { data: row } = await supabase.from("faqs").select("id, class_id, faculty_id").eq("id", id).maybeSingle();
  if (!row) return;

  let siblingsQuery = supabase
    .from("faqs")
    .select("id")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  siblingsQuery = row.class_id ? siblingsQuery.eq("class_id", row.class_id) : siblingsQuery.eq("faculty_id", row.faculty_id);

  const { data: siblings } = await siblingsQuery;
  const ids = ((siblings ?? []) as { id: string }[]).map((s) => s.id);
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= ids.length) return;

  [ids[from], ids[to]] = [ids[to], ids[from]];
  await Promise.all(ids.map((faqId, index) => supabase.from("faqs").update({ sort_order: index }).eq("id", faqId)));
  refresh();
}

// Permanently removes a FAQ. Archiving hides it instead and can be undone.
export async function deleteFaqAction(formData: FormData): Promise<void> {
  const id = cleanId(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("faqs").delete().eq("id", id);
  refresh();
}
