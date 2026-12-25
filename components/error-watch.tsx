"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/report-error";

// Listens for errors that happen outside the screens' own error handling and reports them.
export function ErrorWatch() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      // Say which file and line it came from, so an error can be traced.
      const where = event.filename ? ` (${event.filename.replace(window.location.origin, "")}:${event.lineno})` : "";
      reportError(event.error ?? `${event.message}${where}`);
    };
    const onRejection = (event: PromiseRejectionEvent) => reportError(event.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
