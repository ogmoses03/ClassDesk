"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// ClassDesk keeps screens you just visited for a short while so going back to them is instant.
// If the copy being shown is a few seconds old (renderedAt is when the server made it), this quietly
// fetches the latest in the background and swaps it in. First visits are already fresh, so nothing extra happens.
export function RefreshIfStale({ renderedAt, after = 4000 }: { renderedAt: number; after?: number }) {
  const router = useRouter();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    // Offline there is nothing newer to fetch (and a failed fetch would reload the page).
    if (!navigator.onLine) return;
    if (Date.now() - renderedAt > after) router.refresh();
  }, [renderedAt, after, router]);

  return null;
}
