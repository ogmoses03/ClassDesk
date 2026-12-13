import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRepContext, ROLE_LABEL } from "@/lib/rep";
import { getViewer } from "@/lib/viewer";
import { Wordmark } from "@/components/wordmark";
import { BellLink } from "@/components/bell-link";
import { ReadOnVisit } from "@/components/read-on-visit";
import { RepNav } from "@/components/rep-nav";
import { WorkspaceSwitch, type WorkspaceLink } from "@/components/workspace-switch";

export default async function RepLayout({ children }: { children: React.ReactNode }) {
  const { user, assignments } = await getRepContext();

  if (!user) redirect("/login");
  // Only verified reps get in. Everyone else goes back to the student area.
  if (assignments.length === 0) redirect("/dashboard");

  const { profile } = await getViewer();
  if (profile && !profile.has_phone) redirect("/onboarding/phone");

  const supabase = await createClient();
  const [unreadResult, inboxResult, adminResult] = await Promise.all([
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("is_read", false),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false)
      .eq("kind", "inquiry"),
    supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "super_admin"),
  ]);
  const unread = unreadResult.count ?? 0;
  const inboxUnread = inboxResult.count ?? 0;
  const isAdmin = (adminResult.count ?? 0) > 0;

  const first = assignments[0];
  const roleLine =
    first.role === "faculty_rep"
      ? { text: `${ROLE_LABEL[first.role]}, ${first.faculties?.name ?? "Faculty"}`, part: null }
      : {
          text: `${ROLE_LABEL[first.role]}, ${first.classes?.departments.name ?? "Your class"}`,
          part: first.classes ? `Part ${first.classes.level}` : null,
        };

  const links: WorkspaceLink[] = [{ key: "student", href: "/dashboard", label: "Student view", hint: "Updates and FAQs" }];
  if (isAdmin) links.push({ key: "admin", href: "/admin", label: "Admin panel", hint: "Requests and students" });

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[248px_1fr]">
      <aside className="hidden p-6 md:block">
        <Wordmark href="/rep" />
        <RepNav variant="side" unread={inboxUnread} />
      </aside>

      <div className="flex min-h-dvh flex-col pb-32 md:pb-0">
        <header className="sticky top-0 z-10 border-b border-hairline bg-surface/85 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] shadow-[0_10px_28px_-18px_rgba(30,40,80,0.45)] backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-serif text-lg font-semibold">Rep workspace</p>
              <p className="flex items-baseline gap-2 text-sm text-muted">
                <span className="truncate">{roleLine.text}</span>
                {roleLine.part ? <span className="shrink-0">{roleLine.part}</span> : null}
              </p>
            </div>
            <BellLink unread={unread} href="/rep/notifications" />
            <WorkspaceSwitch links={links} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-4">{children}</main>
      </div>

      <RepNav variant="bottom" unread={inboxUnread} />
      <ReadOnVisit hasUnread={unread > 0} />
    </div>
  );
}
