import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth";
import { getShell } from "@/lib/shell";

// Is the signed-in person the platform's Super Admin?
export const getAdminContext = cache(async () => {
  const user = await getAuthUser();
  if (!user) return { user: null, isAdmin: false };
  const { isAdmin } = await getShell();
  return { user, isAdmin };
});

// Looks up names for a list of people, since some tables only store ids.
export async function namesFor(ids: string[]) {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  const map = new Map<string, { full_name: string; matric_number: string }>();
  if (unique.length === 0) return map;

  const supabase = await createClient();
  const { data } = await supabase.rpc("admin_names", { p_ids: unique });
  for (const p of (data ?? []) as { id: string; full_name: string; matric_number: string }[]) {
    map.set(p.id, p);
  }
  return map;
}
