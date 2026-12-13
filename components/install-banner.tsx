"use client";

import { useEffect, useState } from "react";
import { Share, X } from "lucide-react";
import type { InstallPromptEvent } from "@/components/pwa-boot";
import { isIosSafari, isStandalone } from "@/lib/pwa-detect";

const DISMISSED_KEY = "classdesk-install-dismissed";
const QUIET_DAYS = 7;

type Mode = "hidden" | "prompt" | "ios";

// A slim bar at the top of the page, like the "Open in app" bar on GitHub.
// On Android it installs ClassDesk in one tap, with no trip through the browser menu.
// On iPhone it shows the two steps, since Safari does not allow a one-tap install.
export function InstallBanner() {
  const [mode, setMode] = useState<Mode>("hidden");

  useEffect(() => {
    let quiet = false;
    try {
      const dismissedAt = Number(localStorage.getItem(DISMISSED_KEY) ?? 0);
      quiet = Date.now() - dismissedAt < QUIET_DAYS * 24 * 60 * 60 * 1000;
    } catch {
      // Private browsing can block storage. The banner then simply shows again next time.
    }

    const update = () => {
      if (quiet || isStandalone()) setMode("hidden");
      else if (window.classdeskInstallPrompt) setMode("prompt");
      else if (isIosSafari()) setMode("ios");
      else setMode("hidden");
    };

    update();
    // The browser offers installation a moment after the page loads.
    window.addEventListener("classdesk-install-available", update);
    return () => window.removeEventListener("classdesk-install-available", update);
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {
      // Nothing to do if storage is blocked.
    }
    setMode("hidden");
  };

  const install = async () => {
    const event: InstallPromptEvent | null | undefined = window.classdeskInstallPrompt;
    if (!event) return;
    await event.prompt();
    const choice = await event.userChoice;
    window.classdeskInstallPrompt = null;
    if (choice.outcome === "dismissed") dismiss();
    else setMode("hidden");
  };

  if (mode === "hidden") return null;

  return (
    <div
      role="region"
      aria-label="Install ClassDesk"
      className="relative z-40 border-b border-hairline bg-surface/90 backdrop-blur-xl"
    >
      <div className="mx-auto flex w-full max-w-2xl items-center gap-2.5 px-3 py-2">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-tint"
        >
          <X size={14} aria-hidden="true" />
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/logo-mark.png" alt="" width={36} height={36} className="size-9 shrink-0 rounded-lg" />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">ClassDesk</p>
          {mode === "prompt" ? (
            <p className="text-xs leading-snug text-muted">Install the app for quicker access</p>
          ) : (
            <p className="flex flex-wrap items-center gap-1 text-xs leading-snug text-muted">
              Tap <Share size={14} aria-label="Share" className="shrink-0 text-accent" /> then Add to Home Screen
            </p>
          )}
        </div>

        {mode === "prompt" ? (
          <button
            type="button"
            onClick={install}
            className="h-8 shrink-0 rounded-full bg-accent px-4 text-sm font-semibold text-accent-contrast shadow-[0_8px_16px_-8px_rgba(31,58,110,0.7)] transition-transform active:scale-95"
          >
            Install
          </button>
        ) : null}
      </div>
    </div>
  );
}
