"use client";

import { useEffect } from "react";
import { savePushAction } from "@/app/push-actions";
import { applicationServerKey, pushSupport, toSavedPhone } from "@/lib/push-client";

const WEEK = 7 * 24 * 60 * 60 * 1000;

// Keeps phone alerts working after you turn them on. Phones sometimes change a phone's alert address,
// and an address belongs to whoever is signed in. This quietly re-registers it when that happens.
// It never asks permission and does nothing unless alerts were already allowed.
export function PushSync({ userId }: { userId: string }) {
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (pushSupport() !== "ready" || Notification.permission !== "granted") return;
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription =
          (await registration.pushManager.getSubscription()) ??
          (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: applicationServerKey() }));
        const phone = toSavedPhone(subscription);
        if (!phone || cancelled) return;

        const key = "cd-push";
        let saved: { endpoint?: string; user?: string; at?: number } = {};
        try {
          saved = JSON.parse(localStorage.getItem(key) ?? "{}");
        } catch {
          saved = {};
        }
        const fresh = saved.endpoint === phone.endpoint && saved.user === userId && Date.now() - (saved.at ?? 0) < WEEK;
        if (fresh) return;

        const result = await savePushAction(phone);
        if (!result.error) {
          localStorage.setItem(key, JSON.stringify({ endpoint: phone.endpoint, user: userId, at: Date.now() }));
        }
      } catch {
        // Alerts are a bonus. Never disturb the app.
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return null;
}
