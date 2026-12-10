"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Inbox, LayoutDashboard, Megaphone, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/rep/inbox", label: "Inbox", icon: Inbox, exact: false },
  { href: "/rep/overview", label: "Overview", icon: LayoutDashboard, exact: false },
  { href: "/rep/announcements", label: "Notices", icon: Megaphone, exact: false },
  { href: "/rep/faqs", label: "FAQs", icon: BookOpen, exact: false },
  { href: "/rep/team", label: "Reps", icon: Users, exact: false },
];

export function RepNav({ variant }: { variant: "bottom" | "side" }) {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  if (variant === "bottom") {
    return (
      <nav
        aria-label="Rep workspace"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid grid-cols-5">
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
    <nav aria-label="Rep workspace" className="mt-8">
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
