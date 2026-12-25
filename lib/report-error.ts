// Sends a short error report to ClassDesk (only for signed-in people), so problems on real phones are visible
// to the admin instead of silently frustrating students. Safe to call from anywhere in the browser.
import { createClient } from "@/lib/supabase/client";

// Errors that just mean "the phone has no connection right now" are not bugs. A bare "Script error." comes from outside
// ClassDesk (a browser add-on, a translation tool or something a network injects into pages), so it says nothing useful.
const IGNORE = /ResizeObserver|Load failed|Failed to fetch|NetworkError|Network request failed|The network connection was lost|Importing a module script failed|AbortError|cancelled|Non-Error promise rejection|^Script error\.?$/i;

export function reportError(error: unknown) {
  try {
    const message = (error instanceof Error ? error.message : typeof error === "string" ? error : "Unknown error").trim();
    if (!message || IGNORE.test(message)) return;
    // The same error is only reported once per visit.
    const key = `cd-err:${message.slice(0, 80)}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void createClient()
      .rpc("report_client_error", { p_message: message, p_path: window.location.pathname, p_user_agent: navigator.userAgent })
      .then(
        () => undefined,
        () => undefined,
      );
  } catch {
    // Reporting must never cause an error of its own.
  }
}
