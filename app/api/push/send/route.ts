import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import webpush from "web-push";
import { createClient } from "@supabase/supabase-js";
import { cleanId, safePath } from "@/lib/safe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Called only by our own database (when a notification is created) to send an alert to a person's phones.
// It proves itself with a shared secret. The secret check, the lookup of phones and the clean-up of
// dead phones all go through database functions that check the same secret, so this code never needs
// a master key to the database.

function sameSecret(given: string, expected: string) {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function clip(value: unknown, max: number) {
  const text = typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim() : "";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

interface Target {
  endpoint: string;
  p256dh: string;
  auth_key: string;
}

export async function POST(request: NextRequest) {
  const secret = process.env.PUSH_WEBHOOK_SECRET;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT ?? "https://classdesk-app.vercel.app";
  if (!secret || !publicKey || !privateKey) {
    return NextResponse.json({ error: "Alerts are not set up." }, { status: 503 });
  }

  if (!sameSecret(request.headers.get("x-push-secret") ?? "", secret)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const raw = await request.text();
  if (raw.length > 4000) return NextResponse.json({ error: "Too large" }, { status: 413 });
  let body: { user_id?: unknown; title?: unknown; body?: unknown; url?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const userId = cleanId(body.user_id);
  if (!userId) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const url = safePath(body.url, "/dashboard");
  const payload = JSON.stringify({
    title: clip(body.title, 80) || "ClassDesk",
    body: clip(body.body, 160),
    url,
    tag: url,
  });

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.rpc("push_targets", { p_secret: secret, p_user: userId });
  if (error) return NextResponse.json({ error: "Lookup failed" }, { status: 502 });
  const targets = (data ?? []) as Target[];
  if (targets.length === 0) return NextResponse.json({ sent: 0 });

  webpush.setVapidDetails(subject, publicKey, privateKey);

  let sent = 0;
  await Promise.all(
    targets.map(async (target) => {
      try {
        await webpush.sendNotification(
          { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth_key } },
          payload,
          { TTL: 60 * 60 * 24, urgency: "high" },
        );
        sent += 1;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        // 404 / 410 mean the phone removed the app or turned alerts off: forget it.
        if (status === 404 || status === 410) {
          await supabase.rpc("push_forget", { p_secret: secret, p_endpoint: target.endpoint });
        }
      }
    }),
  );

  return NextResponse.json({ sent });
}
