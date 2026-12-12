"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

// Copies text to the clipboard in one tap and says so.
export function CopyButton({
  text,
  label = "Copy",
  variant = "pill",
  className,
}: {
  text: string;
  label?: string;
  variant?: "pill" | "tile";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers: fall back to selecting a hidden text box.
      const box = document.createElement("textarea");
      box.value = text;
      box.style.position = "fixed";
      box.style.opacity = "0";
      document.body.appendChild(box);
      box.select();
      document.execCommand("copy");
      box.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className={cn(
        variant === "tile"
          ? "flex w-full flex-col items-center gap-1.5 rounded-2xl border border-hairline bg-surface py-3 text-sm text-muted transition-colors hover:bg-accent-tint"
          : "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-hairline px-3 text-sm text-muted hover:bg-accent-tint",
        copied && "border-resolved/40 text-resolved",
        className,
      )}
    >
      {copied ? (
        <Check size={variant === "tile" ? 22 : 16} aria-hidden="true" />
      ) : (
        <Copy size={variant === "tile" ? 22 : 16} aria-hidden="true" />
      )}
      {copied ? "Copied" : label}
    </button>
  );
}
