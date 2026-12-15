import { cache } from "react";
import { getAuthUser } from "@/lib/auth";
import { getShell } from "@/lib/shell";
import type { Profile } from "@/lib/types";

// Who is looking at the page, and what is their academic profile?
// Both parts are cached per request, so the layout and the page share one lookup.
export const getViewer = cache(async () => {
  const user = await getAuthUser();
  if (!user) return { user: null, profile: null as Profile | null };
  const { profile } = await getShell();
  return { user, profile };
});
