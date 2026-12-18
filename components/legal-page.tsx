import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { SITE } from "@/lib/site";

// Shared frame and text styles for the Privacy Policy and Terms pages.
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-16 pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <div className="flex items-center gap-2">
        <Link href="/" aria-label="Back to the home page" className="-ml-2 flex size-10 items-center justify-center rounded-full hover:bg-accent-tint">
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <Wordmark />
      </div>
      <h1 className="mt-8 text-3xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-muted">Last updated {SITE.updated}</p>
      <div className="mt-6 space-y-4 leading-relaxed">{children}</div>
      <p className="mt-12 border-t border-hairline pt-6 text-sm text-muted">
        <Link href="/privacy" className="underline underline-offset-4">Privacy Policy</Link>
        {" · "}
        <Link href="/terms" className="underline underline-offset-4">Terms of Use</Link>
      </p>
    </main>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-4 font-serif text-xl font-semibold">{children}</h2>;
}

export function UL({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-5">{children}</ul>;
}

export function Contact() {
  return SITE.contactEmail ? (
    <p>
      Write to us at{" "}
      <a href={`mailto:${SITE.contactEmail}`} className="font-medium text-accent underline underline-offset-4">
        {SITE.contactEmail}
      </a>
      .
    </p>
  ) : (
    <p>To reach us, message your Class Rep or Faculty Rep through ClassDesk and ask them to pass your request to the ClassDesk team.</p>
  );
}
