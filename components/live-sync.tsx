"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Screens where a live connection is worth having: chats and the rep inbox.
// Everywhere else the app just refreshes when you come back to it.
const LIVE_PREFIXES = ["/dashboard/ask", "/rep/inbox", "/rep/team"];

const POLL_MS = 12_000; // quiet refresh while a chat is open but the live connection is not available
const AWAY_MS = 15_000; // how long you must be away before coming back triggers a refresh
const CONNECT_TIMEOUT_MS = 8_000; // how long to wait for the live connection before falling back to quiet refresh
const IDLE_MS = 20_000; // how long the screen may stay off before the live connection is let go

type Browser = ReturnType<typeof createClient>;

// Keeps what is on screen up to date.
//
// Designed around the free Supabase plan, which allows only 200 live connections at once:
//  - a connection is open ONLY while you are inside a chat or the rep inbox AND the screen is on;
//  - it is released 20 seconds after the screen goes off, and when you leave the chat;
//  - if a connection cannot be made (for example the limit is full), the chat simply refreshes every 12 seconds instead.
// The live channel never carries message text. It only says "something changed"; the app then
// fetches the real data the normal, access-checked way.
export function LiveSync({ userId }: { userId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const live = LIVE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  const refreshTimer = useRef<number | undefined>(undefined);
  const hiddenAt = useRef<number | null>(null);

  const refresh = useCallback(() => {
    // Offline there is nothing newer to fetch (and a failed fetch would reload the page).
    if (!navigator.onLine) return;
    window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => router.refresh(), 250);
  }, [router]);

  // Coming back to the app (or the network coming back): fetch the latest if you were away a while.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt.current = Date.now();
        return;
      }
      const away = hiddenAt.current ? Date.now() - hiddenAt.current : 0;
      hiddenAt.current = null;
      if (away > AWAY_MS) refresh();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", refresh);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", refresh);
      window.removeEventListener("pageshow", onPageShow);
      window.clearTimeout(refreshTimer.current);
    };
  }, [refresh]);

  // The live connection itself.
  useEffect(() => {
    if (!live) return;

    let cancelled = false;
    let supabase: Browser | null = null;
    let channel: ReturnType<Browser["channel"]> | null = null;
    let poll: number | undefined;
    let connectTimer: number | undefined;
    let idleTimer: number | undefined;
    let connected = false;
    let wasConnected = false;

    const stopPolling = () => {
      window.clearInterval(poll);
      poll = undefined;
    };
    const startPolling = () => {
      if (poll) return;
      poll = window.setInterval(() => {
        if (document.visibilityState === "visible") refresh();
      }, POLL_MS);
    };

    const disconnect = () => {
      window.clearTimeout(connectTimer);
      connected = false;
      if (supabase && channel) void supabase.removeChannel(channel);
      channel = null;
      // Let go of the connection completely so it does not count against the plan limit.
      supabase?.realtime.disconnect();
    };

    const connect = async () => {
      if (cancelled || channel || document.visibilityState !== "visible" || !navigator.onLine) return;
      try {
        supabase = createClient();
        const { data } = await supabase.auth.getSession();
        if (cancelled || !data.session) return;
        await supabase.realtime.setAuth(data.session.access_token);
        if (cancelled) return;

        channel = supabase.channel(`user:${userId}`, { config: { private: true } });
        channel
          .on("broadcast", { event: "changed" }, () => refresh())
          .subscribe((status) => {
            if (status === "SUBSCRIBED") {
              connected = true;
              window.clearTimeout(connectTimer);
              stopPolling();
              // After a dropped connection, catch up on anything missed.
              if (wasConnected) refresh();
              wasConnected = true;
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
              connected = false;
              startPolling();
            }
          });
        connectTimer = window.setTimeout(() => {
          if (!connected) startPolling();
        }, CONNECT_TIMEOUT_MS);
      } catch {
        startPolling();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        window.clearTimeout(idleTimer);
        void connect();
      } else {
        // Screen off or app switched: keep the connection for a short while, then release it.
        idleTimer = window.setTimeout(() => {
          disconnect();
          stopPolling();
        }, IDLE_MS);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    void connect();

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(idleTimer);
      stopPolling();
      disconnect();
    };
  }, [live, userId, refresh]);

  return null;
}
