"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// A full chat screen, built to behave like WhatsApp:
//  - the header stays at the top,
//  - the thread scrolls in the middle,
//  - the message box stays at the bottom.
// When the keyboard opens, only the message box moves up. The screen follows the visible area
// (the part of the screen not covered by the keyboard), so the header never disappears and the
// latest message stays in view while you type.
// "floating" is a small pill that stays visible over the top of the thread while you scroll.
export function ChatScreen({
  header,
  footer,
  floating,
  overlay,
  scrollKey,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  floating?: React.ReactNode;
  // A small card that sits just above the message box (for example "this may already be answered").
  overlay?: React.ReactNode;
  scrollKey?: string | number;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const scrollToBottom = () => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  };

  // Follow the visible area, and keep the page itself from scrolling while a chat is open.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const viewport = window.visualViewport;
    document.documentElement.classList.add("chat-open");

    const update = () => {
      if (viewport) {
        const keyboard = window.innerHeight - viewport.height > 120;
        // On an iPhone Home Screen app the screen can be measured a little short at launch (see ViewportSettle).
        const shortfall = keyboard ? 0 : Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--cd-shortfall")) || 0;
        el.style.height = `${viewport.height + shortfall}px`;
        el.style.top = `${viewport.offsetTop}px`;
        setKeyboardOpen(keyboard);
      }
      if (atBottom.current) scrollToBottom();
    };

    update();
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    window.addEventListener("cd-shortfall", update);

    return () => {
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("cd-shortfall", update);
      document.documentElement.classList.remove("chat-open");
    };
  }, []);

  // Remember whether you are reading the latest messages, and keep them in view when the space changes
  // (the keyboard opens, or the message box grows as you type).
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;

    const onScroll = () => {
      atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    };
    el.addEventListener("scroll", onScroll, { passive: true });

    const observer = new ResizeObserver(() => {
      if (atBottom.current) scrollToBottom();
    });
    observer.observe(el);

    return () => {
      el.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  // A new message arrived or was sent: jump to it.
  useEffect(() => {
    atBottom.current = true;
    const frame = requestAnimationFrame(scrollToBottom);
    return () => cancelAnimationFrame(frame);
  }, [scrollKey]);

  return (
    <div
      ref={root}
      style={{ height: "100dvh" }}
      className="fixed left-0 right-0 top-0 z-50 flex flex-col bg-paper md:left-[248px]"
    >
      <div className="relative z-20 shrink-0 border-b border-hairline bg-surface/90 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] shadow-[0_10px_28px_-18px_rgba(30,40,80,0.45)] backdrop-blur-xl">
        <div className="mx-auto w-full max-w-2xl">{header}</div>
      </div>

      <div className="relative min-h-0 flex-1">
        {floating ? (
          <div className="pointer-events-none absolute inset-x-0 top-2 z-10 px-4">
            <div className="mx-auto w-full max-w-2xl">
              <div className="pointer-events-auto relative ml-[3.25rem] w-fit max-w-[calc(100%-3.25rem)] rounded-2xl bg-ink px-3.5 py-2 text-sm text-paper shadow-[0_14px_30px_-12px_rgba(0,0,0,0.5)] before:absolute before:-top-1 before:left-3.5 before:size-3 before:rotate-45 before:rounded-[3px] before:bg-ink before:content-['']">
                {floating}
              </div>
            </div>
          </div>
        ) : null}

        <div ref={scroller} className={cn("h-full overflow-y-auto overscroll-contain px-4 pb-4", floating ? "pt-20" : "pt-4")}>
          <div className="mx-auto w-full max-w-2xl">{children}</div>
        </div>

        {overlay ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 px-4">
            <div className="pointer-events-auto mx-auto w-full max-w-2xl">{overlay}</div>
          </div>
        ) : null}
      </div>

      <div
        className={cn(
          "max-h-[55%] shrink-0 overflow-y-auto bg-paper px-4 pt-2",
          keyboardOpen ? "pb-2" : "pb-[calc(env(safe-area-inset-bottom)+0.75rem)]",
        )}
      >
        <div className="mx-auto w-full max-w-2xl">{footer}</div>
      </div>
    </div>
  );
}
