import { redirect } from "next/navigation";
import Link from "next/link";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import type { RepRow } from "@/lib/types";
import { Wordmark } from "@/components/wordmark";
import { DashboardNav } from "@/components/dashboard-nav";
import { cn } from "@/lib/utils";

const MODE_LABEL: Record<RepRow["mode"], string> = {
  active: "Active",
  busy: "In class",
  quiet: "Quiet hours",
};

const STATUS_ROLES = [
  { role: "class_rep", label: "Class Rep" },
  { role: "assistant_rep", label: "Assistant" },
  { role: "faculty_rep", label: "Faculty Rep" },
] as const;

// If a role has several people (two assistants), show the most available one.
function summarize(rows: RepRow[]): RepRow["mode"] | null {
  if (rows.length === 0) return null;
  if (rows.some((r) => r.mode === "active")) return "active";
  if (rows.some((r) => r.mode === "busy")) return "busy";
  return "quiet";
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getViewer();

  if (!user) redirect("/login");
  if (!profile || profile.status === "removed") redirect("/onboarding");
  if (!profile.has_phone) redirect("/onboarding/phone");

  const supabase = await createClient();
  const [repsResult, unreadResult, repRoleResult, adminResult] = await Promise.all([
    supabase.rpc("get_my_reps"),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("is_read", false),
    supabase.from("rep_assignments").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "super_admin"),
  ]);

  const reps = (repsResult.data ?? []) as RepRow[];
  const statuses = STATUS_ROLES.map(({ role, label }) => ({
    label,
    mode: summarize(reps.filter((r) => r.rep_role === role)),
  })).filter((x) => x.mode !== null) as { label: string; mode: RepRow["mode"] }[];
  const unread = unreadResult.count ?? 0;
  const isRep = (repRoleResult.count ?? 0) > 0;
  const isAdmin = (adminResult.count ?? 0) > 0;

  const contextLabel = `${profile.classes.departments.name}, Part ${profile.classes.level}`;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      <aside className="hidden border-r border-hairline p-6 md:block">
        <Wordmark href="/dashboard" />
        <DashboardNav variant="side" showAsk={!isRep} />
      </aside>

      <div className="flex min-h-dvh flex-col pb-24 md:pb-0">
        <header className="sticky top-0 z-10 border-b border-hairline bg-paper/95 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur">
          <div className="mx-auto flex w-full max-w-2xl items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-serif text-lg font-semibold">{contextLabel}</p>
              {statuses.length === 0 ? (
                <p className="mt-0.5 text-sm text-muted">No verified reps yet</p>
              ) : (
                <ul className="mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-muted">
                  {statuses.map((x) => (
                    <li key={x.label} className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={cn("inline-block size-2 rounded-full", x.mode === "active" ? "bg-resolved" : "bg-muted/60")}
                      />
                      {x.label}: {MODE_LABEL[x.mode]}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="ml-auto flex shrink-0 items-center">
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="rounded-md px-3 py-2 text-sm font-medium text-accent hover:bg-accent-tint"
                >
                  Admin
                </Link>
              ) : null}
              {isRep ? (
                <Link
                  href="/rep"
                  className="rounded-md px-3 py-2 text-sm font-medium text-accent hover:bg-accent-tint"
                >
                  Rep workspace
                </Link>
              ) : null}
            </div>

            <Link
              href="/dashboard/notifications"
              aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
              className="relative flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-accent-tint"
            >
              <Bell size={22} aria-hidden="true" />
              {unread > 0 ? (
                <span className="absolute right-1.5 top-1.5 flex min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-contrast">
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : null}
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">{children}</main>
      </div>

      <DashboardNav variant="bottom" showAsk={!isRep} />
    </div>
  );
}
