"use client";

import { useEffect } from "react";

// While you are online and signed in, quietly keep a copy of the Updates and FAQs pages
// so they are there when the connection drops. Private pages are never kept.
export function SavePages({ instant }: { instant: boolean }) {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;

    const save = async () => {
      if (!navigator.onLine) return;
      try {
        const registration = await navigator.serviceWorker.ready;
        registration.active?.postMessage({ type: "SAVE_PAGES", urls: ["/dashboard", "/dashboard/faqs"], instant });
      } catch {
        // No service worker yet. It will save next time.
      }
    };

    void save();
    window.addEventListener("online", save);
    return () => window.removeEventListener("online", save);
  }, [instant]);

  return null;
}
