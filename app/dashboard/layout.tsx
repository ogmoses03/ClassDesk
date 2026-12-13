import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import type { RepRow } from "@/lib/types";
import { Wordmark } from "@/components/wordmark";
import { BellLink } from "@/components/bell-link";
import { DashboardNav } from "@/components/dashboard-nav";
import { ReadOnVisit } from "@/components/read-on-visit";
import { SavePages } from "@/components/save-pages";
import { RepsStatus, type RepSummary } from "@/components/reps-status";
import { WorkspaceSwitch, type WorkspaceLink } from "@/components/workspace-switch";

const STATUS_ROLES = [
  { role: "class_rep", label: "Class Rep" },
  { role: "assistant_rep", label: "Assistant Class Rep" },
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
  const repSummaries = STATUS_ROLES.map(({ role, label }): RepSummary | null => {
    const rows = reps.filter((r) => r.rep_role === role);
    const mode = summarize(rows);
    if (!mode) return null;
    const pick = rows.find((r) => r.mode === mode) ?? rows[0];
    return {
      key: role,
      role: label,
      names: rows.map((r) => r.rep_name).join(", "),
      mode,
      note: mode === "quiet" ? pick.auto_reply : null,
    };
  }).filter((x): x is RepSummary => x !== null);

  const unread = unreadResult.count ?? 0;
  const isRep = (repRoleResult.count ?? 0) > 0;
  const isAdmin = (adminResult.count ?? 0) > 0;

  const links: WorkspaceLink[] = [];
  if (isRep) links.push({ key: "rep", href: "/rep/inbox", label: "Rep workspace", hint: "Your inbox and tools" });
  if (isAdmin) links.push({ key: "admin", href: "/admin", label: "Admin panel", hint: "Requests and students" });

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[248px_1fr]">
      <aside className="hidden p-6 md:block">
        <Wordmark href="/dashboard" />
        <DashboardNav variant="side" showAsk={!isRep} unread={unread} />
      </aside>

      <div className="flex min-h-dvh flex-col pb-32 md:pb-0">
        <header className="sticky top-0 z-10 border-b border-hairline bg-surface/85 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] shadow-[0_10px_28px_-18px_rgba(30,40,80,0.45)] backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              {/* The part always stays visible; only a very long department name is shortened. */}
              <p className="flex items-baseline gap-2 font-serif text-lg font-semibold">
                <span className="truncate">{profile.classes.departments.name}</span>
                <span className="shrink-0 text-sm font-normal text-muted">Part {profile.classes.level}</span>
              </p>
              <div className="mt-1.5">
                <RepsStatus reps={repSummaries} askHref={isRep ? undefined : "/dashboard/ask"} />
              </div>
            </div>
            <BellLink unread={unread} />
            <WorkspaceSwitch links={links} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-4">{children}</main>
      </div>

      <DashboardNav variant="bottom" showAsk={!isRep} unread={unread} />
      <ReadOnVisit hasUnread={unread > 0} />
      <SavePages />
    </div>
  );
}
