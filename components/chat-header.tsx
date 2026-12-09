import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Avatar } from "@/components/avatar";

// The top bar of a chat: back arrow, who you are talking to, their status, and a menu on the right.
export function ChatHeader({
  backHref,
  backLabel,
  name,
  tag,
  subtitle,
  actions,
}: {
  backHref: string;
  backLabel: string;
  name: string;
  tag?: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <Link
        href={backHref}
        aria-label={backLabel}
        className="-ml-2 flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-accent-tint"
      >
        <ArrowLeft size={20} aria-hidden="true" />
      </Link>

      <Avatar name={name} tone="solid" className="size-10 text-base" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <h1 className="truncate font-serif text-lg font-semibold">{name}</h1>
          {tag ? (
            <span className="rounded-full bg-accent-tint px-2 py-0.5 text-xs font-medium text-accent">{tag}</span>
          ) : null}
        </div>
        {subtitle ? <div className="truncate text-sm text-muted">{subtitle}</div> : null}
      </div>

      {actions}
    </div>
  );
}
