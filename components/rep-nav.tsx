"use client";

import { BookOpen, Inbox, LayoutDashboard, Plus, Users } from "lucide-react";
import { NavBar, type NavFab, type NavItem } from "@/components/nav-bar";

export function RepNav({ variant, unread = 0 }: { variant: "bottom" | "side"; unread?: number }) {
  const items: NavItem[] = [
    { href: "/rep/inbox", label: "Inbox", icon: Inbox, badge: unread },
    { href: "/rep/overview", label: "Overview", icon: LayoutDashboard },
    { href: "/rep/faqs", label: "FAQs", icon: BookOpen },
    { href: "/rep/team", label: "Reps", icon: Users },
  ];

  // The big round button is for the thing reps do most: posting a notice.
  const fab: NavFab = { href: "/rep/announcements", label: "Post a notice", sideLabel: "Notices", icon: Plus };

  return <NavBar items={items} fab={fab} variant={variant} ariaLabel="Rep workspace" />;
}
