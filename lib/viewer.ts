import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

// Who is looking at the page, and what is their academic profile?
// cache() makes sure we ask the database once per request, even if the
// layout and the page both call this.
export const getViewer = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, profile: null as Profile | null };

  const { data } = await supabase
    .from("profiles")
    .select(
      "id, full_name, matric_number, status, blocked_until, has_phone, classes(level, departments(name, short_code, faculties(name)))",
    )
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile: (data as unknown as Profile | null) ?? null };
});
