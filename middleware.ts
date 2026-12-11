import type { NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/session";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  runtime: "nodejs",
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
