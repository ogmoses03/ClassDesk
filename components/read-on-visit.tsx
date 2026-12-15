"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { clearForPathAction } from "@/app/dashboard/notifications/actions";
import { pathMatches } from "@/lib/notification-match";

// Quietly clears notifications whose subject you have just opened, so the counter stays honest
// even if you never tap the bell.
// It only talks to the server when the screen you opened is one an unread notification points to.
// (Server calls wait in line in front of page changes, so doing this on every tap made the app feel slow.)
export function ReadOnVisit({ links }: { links: string[] }) {
  const pathname = usePathname();
  const relevant = links.some((link) => pathMatches(pathname, link));

  useEffect(() => {
    if (relevant) void clearForPathAction(pathname);
  }, [pathname, relevant]);

  return null;
}
