import Link from "next/link";
import { cn } from "@/lib/utils";

// The ClassDesk logo mark (an open book inside a chat bubble) next to the name.
export function Wordmark({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 text-ink", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/logo-mark.png" alt="" width={36} height={36} className="size-9 shrink-0 rounded-xl" />
      <span className="font-serif text-2xl font-semibold tracking-tight">ClassDesk</span>
    </Link>
  );
}
