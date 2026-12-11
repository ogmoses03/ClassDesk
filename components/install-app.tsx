"use client";

import { useEffect, useState } from "react";
import { Check, Share } from "lucide-react";
import type { InstallPromptEvent } from "@/components/pwa-boot";
import { Button } from "@/components/ui/button";

type Mode = "checking" | "installed" | "prompt" | "ios" | "other";

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos() {
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

// An invitation to put ClassDesk on the home screen, with the right steps for the phone in hand.
export function InstallApp() {
  const [mode, setMode] = useState<Mode>("checking");

  useEffect(() => {
    const update = () => {
      if (isStandalone()) setMode("installed");
      else if (window.classdeskInstallPrompt) setMode("prompt");
      else if (isIos()) setMode("ios");
      else setMode("other");
    };
    update();
    window.addEventListener("classdesk-install-available", update);
    return () => window.removeEventListener("classdesk-install-available", update);
  }, []);

  const install = async () => {
    const event: InstallPromptEvent | null | undefined = window.classdeskInstallPrompt;
    if (!event) return;
    await event.prompt();
    await event.userChoice;
    window.classdeskInstallPrompt = null;
    window.dispatchEvent(new Event("classdesk-install-available"));
  };

  if (mode === "checking") return null;

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-4">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={52} height={52} className="size-13 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <p className="font-serif text-lg font-semibold">
            {mode === "installed" ? "ClassDesk is on your home screen" : "Install ClassDesk"}
          </p>
          <p className="text-sm text-muted">
            {mode === "installed"
              ? "You are using the installed app."
              : "Open it like an app and read recent updates even when your data runs out."}
          </p>
        </div>
        {mode === "installed" ? <Check size={20} aria-hidden="true" className="ml-auto shrink-0 text-resolved" /> : null}
      </div>

      {mode === "prompt" ? (
        <Button type="button" onClick={install} width="full" className="mt-4">
          Install app
        </Button>
      ) : null}

      {mode === "ios" ? (
        <ol className="mt-4 space-y-2 rounded-xl bg-paper p-3 text-sm">
          <li className="flex items-center gap-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-contrast">
              1
            </span>
            <span className="flex items-center gap-1.5">
              Tap the <Share size={16} aria-label="Share" className="text-accent" /> Share button in Safari
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-contrast">
              2
            </span>
            Choose Add to Home Screen
          </li>
        </ol>
      ) : null}

      {mode === "other" ? (
        <p className="mt-4 rounded-xl bg-paper p-3 text-sm text-muted">
          Open ClassDesk in Chrome on Android or Safari on iPhone to add it to your home screen.
        </p>
      ) : null}
    </div>
  );
}
