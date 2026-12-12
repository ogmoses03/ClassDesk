import Link from "next/link";
import { Bell } from "lucide-react";

export function BellLink({ unread, href = "/dashboard/notifications" }: { unread: number; href?: string }) {
  return (
    <Link
      href={href}
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className="relative flex size-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-surface transition-colors hover:bg-accent-tint"
    >
      <Bell size={20} aria-hidden="true" />
      {unread > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-accent-contrast ring-2 ring-paper">
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
    </Link>
  );
}
