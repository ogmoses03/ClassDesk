"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { clearForPathAction } from "@/app/dashboard/notifications/actions";

// Quietly clears notifications whose subject you have just opened, so the counter stays honest
// even if you never tap the bell.
export function ReadOnVisit({ hasUnread }: { hasUnread: boolean }) {
  const pathname = usePathname();

  useEffect(() => {
    if (hasUnread) void clearForPathAction(pathname);
  }, [pathname, hasUnread]);

  return null;
}
