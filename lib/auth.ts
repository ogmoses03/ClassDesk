import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export interface AuthUser {
  id: string;
  email?: string;
  // What Google shared when they signed in (used to pre-fill the name on the sign-up form).
  user_metadata?: { full_name?: string; name?: string };
}

// Who is signed in? This checks the login token on our own server (no trip to Supabase),
// so it costs almost nothing. The token is signed, so it cannot be faked. Anything that
// changes data is still checked by the database itself, using the same token.
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const extra = claims as { email?: string; user_metadata?: { full_name?: string; name?: string } };
  return { id: claims.sub, email: extra.email, user_metadata: extra.user_metadata };
});
