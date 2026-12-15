"use client";

import { useEffect, useState } from "react";

export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    classdeskInstallPrompt?: InstallPromptEvent | null;
  }
}

// Runs once for the whole app: registers the service worker, remembers the browser's install
// offer so the Profile page can use it later, and shows a small notice while you are offline.
export function PwaBoot() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID ?? "1"}`).catch(() => undefined);
    }

    const onPrompt = (event: Event) => {
      event.preventDefault();
      window.classdeskInstallPrompt = event as InstallPromptEvent;
      window.dispatchEvent(new Event("classdesk-install-available"));
    };
    const onInstalled = () => {
      window.classdeskInstallPrompt = null;
      window.dispatchEvent(new Event("classdesk-install-available"));
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    setOnline(navigator.onLine);
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      className="fixed right-3 top-[calc(env(safe-area-inset-top)+0.5rem)] z-[60] max-w-[60vw] rounded-2xl bg-ink px-3 py-1.5 text-right text-xs font-medium leading-snug text-paper shadow-[0_12px_30px_-12px_rgba(0,0,0,0.5)]"
    >
      Offline. Showing what you last opened.
    </div>
  );
}
