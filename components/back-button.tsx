"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

// Goes back to the page you came from. If there is no page to go back to
// (for example the app was opened straight into this chat), it goes to a sensible fallback.
export function BackButton({ fallbackHref, label }: { fallbackHref: string; label: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push(fallbackHref);
      }}
      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-surface transition-colors hover:bg-accent-tint"
    >
      <ArrowLeft size={20} aria-hidden="true" />
    </button>
  );
}
