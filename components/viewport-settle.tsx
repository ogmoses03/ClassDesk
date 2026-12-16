"use client";

import { useEffect } from "react";
import { isIos, isStandalone } from "@/lib/pwa-detect";

// On an iPhone, an app opened from the Home Screen sometimes measures its screen slightly wrong at launch,
// so fixed things like the bottom bar sit a little off until your first drag. A drag makes the phone
// measure again. This does that tiny "drag" for you, invisibly, right after the app opens.
// It does nothing in a normal browser, in a chat, or if you have already scrolled.
export function ViewportSettle() {
  useEffect(() => {
    if (!isIos() || !isStandalone()) return;

    const timers: number[] = [];
    const settle = () => {
      if (window.scrollY > 0 || document.documentElement.classList.contains("chat-open")) return;
      const body = document.body;
      const original = body.style.minHeight;
      // Make the page 2px taller for a moment so it can be nudged, nudge it, then put everything back.
      body.style.minHeight = "calc(100dvh + 2px)";
      window.scrollTo(0, 1);
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        body.style.minHeight = original;
      });
    };

    timers.push(window.setTimeout(settle, 60), window.setTimeout(settle, 500), window.setTimeout(settle, 1500));
    const onVisible = () => {
      if (document.visibilityState === "visible") timers.push(window.setTimeout(settle, 80));
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}
