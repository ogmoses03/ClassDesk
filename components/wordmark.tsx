import Link from "next/link";
import { cn } from "@/lib/utils";

export function Wordmark({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn("font-serif text-2xl font-semibold tracking-tight text-ink", className)}
    >
      ClassDesk
    </Link>
  );
}
