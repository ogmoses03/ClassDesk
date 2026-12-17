"use client";

import { useEffect } from "react";

// While you are online and signed in, quietly keep a copy of your home pages (and FAQs for students)
// so the app opens instantly and still opens when the connection drops. Private pages are never shared.
// "home" is where this person starts: students on /dashboard, reps on /rep/inbox.
export function SavePages({ home, urls }: { home: "/dashboard" | "/rep/inbox"; urls: string[] }) {
  const key = urls.join(",");

  useEffect(() => {
    try {
      localStorage.setItem("cd-home", home);
    } catch {
      // Private mode: the launch screen then opens on /dashboard, which still works for everyone.
    }
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;

    const save = async () => {
      if (!navigator.onLine) return;
      try {
        const registration = await navigator.serviceWorker.ready;
        registration.active?.postMessage({ type: "SAVE_PAGES", urls: key.split(","), home });
      } catch {
        // No service worker yet. It will save next time.
      }
    };

    void save();
    window.addEventListener("online", save);
    return () => window.removeEventListener("online", save);
  }, [home, key]);

  return null;
}
