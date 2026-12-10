import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Is the signed-in person the platform's Super Admin?
export const getAdminContext = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, isAdmin: false };

  const { count } = await supabase
    .from("user_roles")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("role", "super_admin");

  return { user, isAdmin: (count ?? 0) > 0 };
});

// Looks up names for a list of people, since some tables only store ids.
export async function namesFor(ids: string[]) {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  const map = new Map<string, { full_name: string; matric_number: string }>();
  if (unique.length === 0) return map;

  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, full_name, matric_number").in("id", unique);
  for (const p of (data ?? []) as { id: string; full_name: string; matric_number: string }[]) {
    map.set(p.id, p);
  }
  return map;
}
