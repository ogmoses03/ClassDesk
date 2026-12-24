"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { cleanId, dbMessage } from "@/lib/safe";

const EXAMPLE = "Write each department on its own line as: Name, CODE (for example: Software Engineering, SEN).";

// Turns the lines the admin typed into the list the database expects. Returns text if something is wrong.
function parseDepartments(raw: string): { name: string; code: string }[] | string {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return `Add at least one department. ${EXAMPLE}`;
  if (lines.length > 12) return "Add up to 12 departments at a time.";

  const departments: { name: string; code: string }[] = [];
  for (const line of lines) {
    const cut = line.lastIndexOf(",");
    if (cut < 1) return `"${line.slice(0, 60)}" needs a code. ${EXAMPLE}`;
    departments.push({ name: line.slice(0, cut).trim(), code: line.slice(cut + 1).trim() });
  }
  return departments;
}

function back(kind: "error" | "done", message: string): never {
  redirect(`/admin/faculties?${kind}=${encodeURIComponent(message.slice(0, 200))}`);
  throw new Error("unreachable"); // redirect() never returns; this only keeps the compiler happy
}

// Creates a faculty and its departments in one go. Every department gets Parts 1 to 5, each with its own class code.
export async function createFacultyAction(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const parsed = parseDepartments(String(formData.get("departments") ?? ""));
  if (typeof parsed === "string") back("error", parsed);

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_create_faculty", { p_name: name, p_departments: parsed });
  if (error) back("error", dbMessage(error));

  revalidatePath("/admin/faculties");
  const count = (parsed as unknown[]).length;
  back("done", `Created ${name} with ${count} department${count === 1 ? "" : "s"}. Each has Parts 1 to 5 and class codes.`);
}

// Adds departments to a faculty that already exists.
export async function addDepartmentsAction(formData: FormData): Promise<void> {
  const facultyId = cleanId(formData.get("faculty_id"));
  const parsed = parseDepartments(String(formData.get("departments") ?? ""));
  if (typeof parsed === "string") back("error", parsed);

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_add_departments", { p_faculty_id: facultyId, p_departments: parsed });
  if (error) back("error", dbMessage(error));

  revalidatePath("/admin/faculties");
  const count = (parsed as unknown[]).length;
  back("done", `Added ${count} department${count === 1 ? "" : "s"}. Each has Parts 1 to 5 and class codes.`);
}

// ---- Editing and deleting ----

export async function renameFacultyAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_rename_faculty", {
    p_faculty_id: cleanId(formData.get("faculty_id")),
    p_name: String(formData.get("name") ?? ""),
  });
  if (error) back("error", dbMessage(error));
  revalidatePath("/admin/faculties");
  back("done", "Faculty renamed.");
}

export async function updateDepartmentAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_department", {
    p_department_id: cleanId(formData.get("department_id")),
    p_name: String(formData.get("name") ?? ""),
    p_code: String(formData.get("code") ?? ""),
  });
  if (error) back("error", dbMessage(error));
  revalidatePath("/admin/faculties");
  back("done", "Department saved.");
}

// Deleting needs the word DELETE typed, and the database refuses anything that still has people or content in it.
export async function deleteDepartmentAction(formData: FormData): Promise<void> {
  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") back("error", "Type DELETE to confirm.");
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_delete_department", { p_department_id: cleanId(formData.get("department_id")) });
  if (error) back("error", dbMessage(error));
  revalidatePath("/admin/faculties");
  back("done", "Department deleted.");
}

export async function deleteFacultyAction(formData: FormData): Promise<void> {
  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") back("error", "Type DELETE to confirm.");
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_delete_faculty", { p_faculty_id: cleanId(formData.get("faculty_id")) });
  if (error) back("error", dbMessage(error));
  revalidatePath("/admin/faculties");
  back("done", "Faculty deleted.");
}
