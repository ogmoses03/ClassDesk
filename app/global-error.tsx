"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/report-error";

// Last safety net: used only if the whole app fails to start. It replaces the normal page
// shell, so it carries its own simple styling and does not depend on anything else.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => reportError(error), [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#eceef5",
          color: "#0f1c2b",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: 340 }}>
          <h1 style={{ fontSize: 26, margin: "0 0 12px", fontFamily: "Georgia, serif" }}>ClassDesk could not start</h1>
          <p style={{ margin: "0 0 24px", color: "#5b6477", lineHeight: 1.5 }}>
            Check your connection and reload. If you are offline, open Updates once while connected so it can be saved.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              height: 44,
              padding: "0 24px",
              borderRadius: 16,
              border: 0,
              background: "#1f3a6e",
              color: "#fff",
              fontSize: 16,
              fontWeight: 500,
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
