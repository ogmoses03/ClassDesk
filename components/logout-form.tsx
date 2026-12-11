"use client";

import { Button } from "@/components/ui/button";

// Logging out also forgets any pages saved for offline reading, so the next person on this phone sees none of it.
export function LogoutForm() {
  return (
    <form
      action="/auth/signout"
      method="post"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        try {
          if ("caches" in window) {
            const keys = await caches.keys();
            await Promise.all(keys.filter((key) => key.startsWith("classdesk-pages")).map((key) => caches.delete(key)));
          }
        } catch {
          // If clearing fails, the service worker clears them when the sign-out request goes through.
        }
        form.submit();
      }}
    >
      <Button type="submit" variant="secondary">
        Log out
      </Button>
    </form>
  );
}
