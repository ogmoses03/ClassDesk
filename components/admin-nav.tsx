"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, ShieldAlert, UserCheck, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Requests", icon: UserCheck, exact: true },
  { href: "/admin/students", label: "Students", icon: Users, exact: false },
  { href: "/admin/moderation", label: "Moderation", icon: ShieldAlert, exact: false },
  { href: "/admin/session", label: "Session", icon: CalendarClock, exact: false },
];

export function AdminNav({ variant }: { variant: "bottom" | "side" }) {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  if (variant === "bottom") {
    return (
      <nav
        aria-label="Admin panel"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid grid-cols-4">
          {items.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1 text-xs",
                    active ? "font-semibold text-accent" : "text-muted",
                  )}
                >
                  <Icon size={22} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Admin panel" className="mt-8">
      <ul className="space-y-1">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-md px-3 text-base",
                  active ? "bg-accent-tint font-semibold text-accent" : "text-ink hover:bg-accent-tint",
                )}
              >
                <Icon size={20} aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
