"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { dbMessage } from "@/lib/safe";

interface SavedPhone {
  endpoint: string;
  p256dh: string;
  auth: string;
}

// Remembers this phone so it can receive alerts. The database only accepts the real push services' addresses.
export async function savePushAction(phone: SavedPhone): Promise<{ error?: string }> {
  if (
    typeof phone?.endpoint !== "string" ||
    typeof phone?.p256dh !== "string" ||
    typeof phone?.auth !== "string" ||
    phone.endpoint.length > 600
  ) {
    return { error: "This phone cannot receive alerts." };
  }
  const userAgent = (await headers()).get("user-agent") ?? undefined;
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_push_subscription", {
    p_endpoint: phone.endpoint,
    p_p256dh: phone.p256dh,
    p_auth: phone.auth,
    p_user_agent: userAgent,
  });
  return error ? { error: dbMessage(error) } : {};
}

export async function removePushAction(endpoint: string): Promise<{ error?: string }> {
  if (typeof endpoint !== "string" || endpoint.length > 600) return {};
  const supabase = await createClient();
  const { error } = await supabase.rpc("remove_push_subscription", { p_endpoint: endpoint });
  return error ? { error: dbMessage(error) } : {};
}

// Sends a real alert through the whole chain, so you can see it arrive.
export async function sendTestPushAction(): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("send_test_notification");
  return error ? { error: dbMessage(error) } : {};
}
