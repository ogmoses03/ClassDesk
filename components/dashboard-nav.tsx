"use client";

import { Bell, BookOpen, Megaphone, MessageSquare, User } from "lucide-react";
import { NavBar, type NavFab, type NavItem } from "@/components/nav-bar";

export function DashboardNav({
  variant,
  showAsk = true,
  unread = 0,
}: {
  variant: "bottom" | "side";
  showAsk?: boolean;
  unread?: number;
}) {
  const items: NavItem[] = [
    { href: "/dashboard", label: "Updates", icon: Megaphone, exact: true },
    { href: "/dashboard/faqs", label: "FAQs", icon: BookOpen },
    { href: "/dashboard/notifications", label: "Alerts", icon: Bell, badge: unread },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ];

  // Reps use their inbox instead, so they do not get the Ask a rep button.
  const fab: NavFab | undefined = showAsk
    ? { href: "/dashboard/ask", label: "Ask a rep", sideLabel: "Ask a rep", icon: MessageSquare }
    : undefined;

  return <NavBar items={items} fab={fab} variant={variant} ariaLabel="Main" />;
}
