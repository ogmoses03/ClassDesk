import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export interface RepAssignment {
  id: string;
  role: "class_rep" | "assistant_rep" | "faculty_rep";
  class_id: string | null;
  faculty_id: string | null;
  classes: { level: number; departments: { name: string; short_code: string } } | null;
  faculties: { name: string } | null;
}

export interface ScopeOption {
  value: string; // "class:<id>" or "faculty:<id>"
  scope_type: "class" | "faculty";
  class_id: string | null;
  faculty_id: string | null;
  label: string;
}

export const ROLE_LABEL: Record<RepAssignment["role"], string> = {
  class_rep: "Class Rep",
  assistant_rep: "Assistant Rep",
  faculty_rep: "Faculty Rep",
};

// The signed-in person and their approved rep roles (empty list if they are not a rep).
export const getRepContext = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, assignments: [] as RepAssignment[] };

  const { data } = await supabase
    .from("rep_assignments")
    .select("id, role, class_id, faculty_id, classes(level, departments(name, short_code)), faculties(name)")
    .eq("user_id", user.id)
    .eq("status", "approved");

  return { user, assignments: (data ?? []) as unknown as RepAssignment[] };
});

// Where this rep is allowed to post: their class(es) and/or their whole faculty.
export function scopeOptions(assignments: RepAssignment[]): ScopeOption[] {
  return assignments.map((a) =>
    a.role === "faculty_rep"
      ? {
          value: `faculty:${a.faculty_id}`,
          scope_type: "faculty" as const,
          class_id: null,
          faculty_id: a.faculty_id,
          label: `Whole faculty${a.faculties ? `: ${a.faculties.name}` : ""}`,
        }
      : {
          value: `class:${a.class_id}`,
          scope_type: "class" as const,
          class_id: a.class_id,
          faculty_id: null,
          label: a.classes ? `${a.classes.departments.name}, Part ${a.classes.level}` : "My class",
        },
  );
}

export function findScope(options: ScopeOption[], value: string) {
  return options.find((o) => o.value === value) ?? null;
}
