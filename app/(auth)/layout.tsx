import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Wordmark } from "@/components/wordmark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col px-5 pb-6 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <div className="flex items-center gap-2">
        <Link
          href="/"
          aria-label="Back to the home page"
          className="-ml-2 flex size-10 items-center justify-center rounded-full hover:bg-accent-tint"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <Wordmark />
      </div>
      <div className="flex flex-1 flex-col justify-center py-10">{children}</div>
      <p className="text-center text-xs text-muted">
        By continuing you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-4">Terms</Link> and{" "}
        <Link href="/privacy" className="underline underline-offset-4">Privacy Policy</Link>.
      </p>
    </main>
  );
}
