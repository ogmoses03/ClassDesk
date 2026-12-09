import { createClient } from "@/lib/supabase/server";

// Reps open on their inbox; everyone else opens on their Updates feed.
export async function getHomePath() {
  const supabase = await createClient();
  const { count } = await supabase
    .from("rep_assignments")
    .select("id", { count: "exact", head: true })
    .eq("status", "approved");
  return (count ?? 0) > 0 ? "/rep/inbox" : "/dashboard";
}
