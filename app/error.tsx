"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reportError } from "@/lib/report-error";

// Shown instead of a raw browser error if a screen fails while it is running.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => reportError(error), [error]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex size-16 items-center justify-center rounded-3xl bg-accent-tint text-accent">
        <RotateCw size={28} aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3 text-muted">
        This screen could not load. If you are offline, open Updates or FAQs once while connected, then try again.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3">
        <Button type="button" onClick={() => reset()}>
          Try again
        </Button>
        <a href="/dashboard" className="text-sm font-medium text-accent underline underline-offset-4">
          Go to Updates
        </a>
        <a href="/dashboard/feedback" className="text-sm text-muted underline underline-offset-4">
          Tell us what happened
        </a>
      </div>
    </main>
  );
}
