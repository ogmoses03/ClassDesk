import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export interface LandingStats {
  classes: number;
  students: number;
  answered: number;
  faqs: number;
}

// The public landing page numbers change slowly, so they are fetched at most once every 5 minutes
// for everyone together, instead of once per visitor. It uses a plain (signed-out) connection.
const loadStats = unstable_cache(
  async (): Promise<LandingStats> => {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data, error } = await supabase.rpc("landing_stats");
    if (error || !data) throw new Error("stats unavailable");
    return data as LandingStats;
  },
  ["landing-stats"],
  { revalidate: 300 },
);

export async function getLandingStats(): Promise<LandingStats | null> {
  try {
    return await loadStats();
  } catch {
    return null;
  }
}
