import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Signing out must come from our own site. A form on another website cannot sign someone out.
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  const sameOrigin = origin ? origin === new URL(request.url).origin : true;
  const sameSite = site ? site === "same-origin" || site === "none" : true;
  if (!sameOrigin || !sameSite) return new NextResponse("Forbidden", { status: 403 });

  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
