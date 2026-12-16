"use client";

import { useEffect } from "react";
import { isIos, isStandalone } from "@/lib/pwa-detect";

// On an iPhone, an app opened from the Home Screen can measure its screen too short at launch (about the
// height of Safari's bottom bar), so fixed things like the bottom navigation float too high until your first drag.
//
// This fixes it two ways, only for iPhone Home Screen apps:
//  1. It measures the missing height and tells the page (--cd-shortfall), so the bar is placed correctly straight away.
//  2. It does the tiny "drag" for you, invisibly, so the phone measures again.
// Once the phone measures correctly the gap is 0 and nothing is adjusted.
export function ViewportSettle() {
  useEffect(() => {
    const iPhone = /iPhone|iPod/i.test(navigator.userAgent) && window.screen.width < 500;
    if (!isIos() || !iPhone || !isStandalone()) return;

    const root = document.documentElement;

    const measure = () => {
      // The full screen height (iPhones report it as the tall side, even when turned sideways).
      const gap = window.screen.height - window.innerHeight;
      // Only the launch glitch is corrected. A keyboard or a sideways phone makes the gap far larger, so is left alone.
      const value = gap >= 20 && gap <= 80 ? Math.round(gap) : 0;
      const next = `${value}px`;
      if (root.style.getPropertyValue("--cd-shortfall") !== next) {
        root.style.setProperty("--cd-shortfall", next);
        window.dispatchEvent(new Event("cd-shortfall"));
      }
    };

    const nudge = () => {
      if (window.scrollY > 0 || root.classList.contains("chat-open")) return;
      const body = document.body;
      const original = body.style.minHeight;
      // Make the page 2px taller for a moment so it can be nudged, nudge it, then put everything back.
      body.style.minHeight = "calc(100dvh + 2px)";
      window.scrollTo(0, 1);
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        body.style.minHeight = original;
        measure();
      });
    };

    const timers: number[] = [];
    measure();
    [30, 120, 400, 1000, 2500].forEach((ms) => timers.push(window.setTimeout(measure, ms)));
    [60, 500, 1500].forEach((ms) => timers.push(window.setTimeout(nudge, ms)));

    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      measure();
      timers.push(window.setTimeout(nudge, 80));
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    window.addEventListener("pageshow", measure);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      window.removeEventListener("pageshow", measure);
    };
  }, []);

  return null;
}
