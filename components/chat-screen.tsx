"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// A full chat screen: a header that stays put, a thread that scrolls, and a message box that
// stays glued to the bottom. The navigation bar is hidden while you are in a chat.
// "floating" is a small pill that stays visible over the top of the thread while you scroll.
export function ChatScreen({
  header,
  footer,
  floating,
  scrollKey,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  floating?: React.ReactNode;
  scrollKey?: string | number;
  children: React.ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);
  }, [scrollKey]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-paper md:left-[232px]">
      <div className="shrink-0 border-b border-hairline bg-paper px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="mx-auto w-full max-w-2xl">{header}</div>
      </div>

      <div className="relative min-h-0 flex-1">
        {floating ? (
          <div className="pointer-events-none absolute inset-x-0 top-2 z-10 flex justify-center px-4">
            <div className="pointer-events-auto max-w-full rounded-2xl border border-hairline bg-surface/95 px-4 py-1.5 text-center text-sm text-muted shadow-sm backdrop-blur">
              {floating}
            </div>
          </div>
        ) : null}

        <div ref={scroller} className={cn("h-full overflow-y-auto overscroll-contain px-4 pb-4", floating ? "pt-16" : "pt-4")}>
          <div className="mx-auto w-full max-w-2xl">{children}</div>
        </div>
      </div>

      <div className="max-h-[55dvh] shrink-0 overflow-y-auto border-t border-hairline bg-paper px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3">
        <div className="mx-auto w-full max-w-2xl">{footer}</div>
      </div>
    </div>
  );
}
