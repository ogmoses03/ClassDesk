"use client";

import { useEffect, useRef } from "react";

// A full chat screen: a header that stays put, a thread that scrolls, and a message box that
// stays glued to the bottom. The navigation bar is hidden while you are in a chat. It opens at the latest message, like any chat app.
export function ChatScreen({
  header,
  footer,
  scrollKey,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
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

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        <div className="mx-auto w-full max-w-2xl">{children}</div>
      </div>

      <div className="max-h-[55dvh] shrink-0 overflow-y-auto border-t border-hairline bg-paper px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3">
        <div className="mx-auto w-full max-w-2xl">{footer}</div>
      </div>
    </div>
  );
}
