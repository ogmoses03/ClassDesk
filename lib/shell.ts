import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth";
import type { Profile, RepRow } from "@/lib/types";
import type { RepAssignment } from "@/lib/rep";

interface RawAssignment {
  id: string;
  role: RepAssignment["role"];
  class_id: string | null;
  faculty_id: string | null;
  level: number | null;
  department: string | null;
  short_code: string | null;
  faculty: string | null;
}

interface RawShell {
  profile: {
    id: string;
    full_name: string;
    status: Profile["status"];
    blocked_until: string | null;
    has_phone: boolean;
    has_ids: boolean;
    class_id: string;
    faculty_id: string;
    level: number;
    department: string;
    short_code: string;
    faculty: string;
  } | null;
  reps: RepRow[];
  unread: number;
  inbox_unread: number;
  unread_links: string[];
  assignments: RawAssignment[];
  is_admin: boolean;
}

export interface Shell {
  profile: Profile | null;
  classId: string | null;
  facultyId: string | null;
  reps: RepRow[];
  unread: number;
  inboxUnread: number;
  unreadLinks: string[];
  assignments: RepAssignment[];
  isAdmin: boolean;
}

const EMPTY: Shell = { profile: null, classId: null, facultyId: null, reps: [], unread: 0, inboxUnread: 0, unreadLinks: [], assignments: [], isAdmin: false };

// Everything the page frame needs (profile, reps, unread counts, rep roles, admin flag) in ONE database trip.
// Layouts and pages both call this, and React keeps a single copy per request.
export const getShell = cache(async (): Promise<Shell> => {
  const user = await getAuthUser();
  if (!user) return EMPTY;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("app_shell");
  // A temporary failure must never look like "no profile" (that would send people to sign-up).
  if (error || !data) throw new Error("Could not load your account. Please try again.");

  const raw = data as RawShell;
  const p = raw.profile;
  return {
    classId: p?.class_id ?? null,
    facultyId: p?.faculty_id ?? null,
    profile: p
      ? {
          id: p.id,
          full_name: p.full_name,
          status: p.status,
          blocked_until: p.blocked_until,
          has_phone: p.has_phone,
          has_ids: p.has_ids,
          classes: {
            level: p.level,
            departments: { name: p.department, short_code: p.short_code, faculties: { name: p.faculty } },
          },
        }
      : null,
    reps: raw.reps ?? [],
    unread: raw.unread ?? 0,
    inboxUnread: raw.inbox_unread ?? 0,
    unreadLinks: raw.unread_links ?? [],
    assignments: (raw.assignments ?? []).map((a) => ({
      id: a.id,
      role: a.role,
      class_id: a.class_id,
      faculty_id: a.faculty_id,
      classes:
        a.level != null && a.department
          ? { level: a.level, departments: { name: a.department, short_code: a.short_code ?? "" } }
          : null,
      faculties: a.role === "faculty_rep" && a.faculty ? { name: a.faculty } : null,
    })),
    isAdmin: raw.is_admin === true,
  };
});
