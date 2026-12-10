"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Megaphone, MessageSquare, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Updates", icon: Megaphone, exact: true },
  { href: "/dashboard/faqs", label: "FAQs", icon: BookOpen, exact: false },
  { href: "/dashboard/ask", label: "Ask a rep", icon: MessageSquare, exact: false },
  { href: "/dashboard/profile", label: "Profile", icon: User, exact: false },
];

export function DashboardNav({ variant, showAsk = true }: { variant: "bottom" | "side"; showAsk?: boolean }) {
  const pathname = usePathname();
  const visible = showAsk ? items : items.filter((i) => i.href !== "/dashboard/ask");

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  if (variant === "bottom") {
    return (
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className={showAsk ? "grid grid-cols-4" : "grid grid-cols-3"}>
          {visible.map(({ href, label, icon: Icon, exact }) => {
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
    <nav aria-label="Main" className="mt-8">
      <ul className="space-y-1">
        {visible.map(({ href, label, icon: Icon, exact }) => {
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
