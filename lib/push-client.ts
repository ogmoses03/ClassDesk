// Browser-side helpers for phone alerts (web push). Only import from client components.
import { isIos, isStandalone } from "@/lib/pwa-detect";

export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export type PushSupport = "ready" | "needs-install" | "unsupported";

// "needs-install": iPhones only allow alerts for apps added to the Home Screen.
export function pushSupport(): PushSupport {
  if (typeof window === "undefined") return "unsupported";
  if (isIos() && !isStandalone()) return "needs-install";
  const ok = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  return ok && VAPID_PUBLIC_KEY ? "ready" : "unsupported";
}

export function applicationServerKey(): BufferSource {
  const padding = "=".repeat((4 - (VAPID_PUBLIC_KEY.length % 4)) % 4);
  const base64 = (VAPID_PUBLIC_KEY + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}

export function toSavedPhone(subscription: PushSubscription) {
  const json = subscription.toJSON();
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) return null;
  return { endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth };
}
