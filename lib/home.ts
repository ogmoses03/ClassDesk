import { getShell } from "@/lib/shell";

// Reps open on their inbox; everyone else opens on their Updates feed.
// Uses the shared page-frame lookup, so it adds no extra database trip.
export async function getHomePath() {
  const { assignments } = await getShell();
  return assignments.length > 0 ? "/rep/inbox" : "/dashboard";
}
