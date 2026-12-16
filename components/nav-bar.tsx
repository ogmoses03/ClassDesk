"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
}

// The raised round button in the middle of the bar: the one thing you most often want to do.
export interface NavFab {
  href: string;
  label: string;
  sideLabel: string;
  icon: LucideIcon;
}

function Badge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-contrast ring-2 ring-surface">
      {count > 9 ? "9+" : count}
    </span>
  );
}

// A floating, frosted navigation bar on phones and a tidy list on larger screens.
export function NavBar({
  items,
  fab,
  ariaLabel,
  variant,
}: {
  items: NavItem[];
  fab?: NavFab;
  ariaLabel: string;
  variant: "bottom" | "side";
}) {
  const pathname = usePathname();
  // The tab you just tapped lights up straight away, before the new page has arrived.
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => setPending(null), [pathname]);
  const current = pending ?? pathname;

  const isActive = (href: string, exact?: boolean) =>
    exact ? current === href : current === href || current.startsWith(href + "/");

  if (variant === "side") {
    const mid = Math.ceil(items.length / 2);
    const list: { href: string; label: string; icon: LucideIcon; exact?: boolean; badge?: number }[] = fab
      ? [
          ...items.slice(0, mid),
          { href: fab.href, label: fab.sideLabel, icon: fab.icon },
          ...items.slice(mid),
        ]
      : items;

    return (
      <nav aria-label={ariaLabel} className="mt-8">
        <ul className="space-y-1.5">
          {list.map(({ href, label, icon: Icon, exact, badge }) => {
            const active = isActive(href, exact);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setPending(href)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-12 items-center gap-3 rounded-2xl px-3.5 text-base transition-colors",
                    active ? "bg-surface font-semibold text-accent shadow-[var(--shadow-soft)]" : "text-ink hover:bg-surface/70",
                  )}
                >
                  <span className="relative">
                    <Icon size={20} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
                    <Badge count={badge ?? 0} />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  const mid = Math.ceil(items.length / 2);
  const left = fab ? items.slice(0, mid) : items;
  const right = fab ? items.slice(mid) : [];

  const renderItem = ({ href, label, icon: Icon, exact, badge }: NavItem) => {
    const active = isActive(href, exact);
    return (
      <li key={href} className="min-w-0 flex-1">
        <Link
          href={href}
          onClick={() => setPending(href)}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex flex-col items-center gap-1 rounded-2xl py-2 text-xs transition-[color,transform] active:scale-95",
            active ? "font-semibold text-accent" : "text-muted",
          )}
        >
          <span className="relative">
            <Icon size={22} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
            <Badge count={badge ?? 0} />
          </span>
          <span className="max-w-full truncate">{label}</span>
        </Link>
      </li>
    );
  };

  return (
    <nav
      aria-label={ariaLabel}
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)_+_0.5rem_-_var(--cd-shortfall,0px))] z-20 transform-gpu md:hidden"
    >
      <ul className="flex items-end justify-between rounded-[2rem] border border-hairline bg-surface/85 px-2 py-1 shadow-[0_22px_46px_-18px_rgba(30,40,80,0.45)] backdrop-blur-xl">
        {left.map(renderItem)}
        {fab ? (
          <li className="flex w-[4.5rem] shrink-0 justify-center">
            <Link
              href={fab.href}
              onClick={() => setPending(fab.href)}
              aria-label={fab.label}
              className="-mt-7 flex size-14 items-center justify-center rounded-full bg-accent text-accent-contrast shadow-[0_16px_30px_-10px_rgba(31,58,110,0.75)] ring-4 ring-paper transition-transform active:scale-95"
            >
              <fab.icon size={24} aria-hidden="true" />
            </Link>
          </li>
        ) : null}
        {right.map(renderItem)}
      </ul>
    </nav>
  );
}
