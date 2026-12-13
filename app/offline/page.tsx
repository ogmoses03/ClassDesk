import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { RetryButton } from "./retry-button";

export const metadata: Metadata = { title: "You are offline" };
export const dynamic = "force-static";

// Shown when there is no connection and the page was not opened before.
export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 pb-8 pt-[calc(env(safe-area-inset-top)+2rem)]">
      <Wordmark href="/" />
      <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
        <span className="flex size-16 items-center justify-center rounded-3xl bg-accent-tint text-accent">
          <WifiOff size={30} aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold">You are offline</h1>
        <p className="mt-3 text-muted">
          There is no connection right now. Updates and FAQs you opened before are still available. Open them from
          the links below, or try again when your data is back.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <RetryButton />
          <div className="flex gap-5 text-sm font-medium">
            <a href="/dashboard" className="text-accent underline underline-offset-4">
              Updates
            </a>
            <a href="/dashboard/faqs" className="text-accent underline underline-offset-4">
              FAQs
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
