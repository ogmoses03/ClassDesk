"use client";

import { CalendarClock, GraduationCap, ShieldAlert, UserCheck, Users } from "lucide-react";
import { NavBar, type NavItem } from "@/components/nav-bar";

const items: NavItem[] = [
  { href: "/admin", label: "Requests", icon: UserCheck, exact: true },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/classes", label: "Classes", icon: GraduationCap },
  { href: "/admin/moderation", label: "Moderation", icon: ShieldAlert },
  { href: "/admin/session", label: "Session", icon: CalendarClock },
];

export function AdminNav({ variant }: { variant: "bottom" | "side" }) {
  return <NavBar items={items} variant={variant} ariaLabel="Admin panel" />;
}
