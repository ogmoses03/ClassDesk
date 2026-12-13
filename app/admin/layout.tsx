import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdminContext } from "@/lib/admin";
import { Wordmark } from "@/components/wordmark";
import { AdminNav } from "@/components/admin-nav";
import { BellLink } from "@/components/bell-link";
import { ReadOnVisit } from "@/components/read-on-visit";
import { WorkspaceSwitch, type WorkspaceLink } from "@/components/workspace-switch";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin } = await getAdminContext();

  if (!user) redirect("/login");
  // Only the Super Admin gets in. Everyone else goes back to the student area.
  if (!isAdmin) redirect("/dashboard");

  const supabase = await createClient();
  const [unreadResult, repResult] = await Promise.all([
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("is_read", false),
    supabase.from("rep_assignments").select("id", { count: "exact", head: true }).eq("status", "approved").eq("user_id", user.id),
  ]);
  const unread = unreadResult.count ?? 0;

  const links: WorkspaceLink[] = [{ key: "student", href: "/dashboard", label: "Student view", hint: "Updates and FAQs" }];
  if ((repResult.count ?? 0) > 0) links.push({ key: "rep", href: "/rep/inbox", label: "Rep workspace", hint: "Your inbox and tools" });

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[248px_1fr]">
      <aside className="hidden p-6 md:block">
        <Wordmark href="/admin" />
        <AdminNav variant="side" />
      </aside>

      <div className="flex min-h-dvh flex-col pb-32 md:pb-0">
        <header className="sticky top-0 z-10 border-b border-hairline bg-surface/85 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] shadow-[0_10px_28px_-18px_rgba(30,40,80,0.45)] backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
            <p className="min-w-0 flex-1 truncate font-serif text-lg font-semibold">Admin panel</p>
            <BellLink unread={unread} href="/admin/notifications" />
            <WorkspaceSwitch links={links} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-4">{children}</main>
      </div>

      <AdminNav variant="bottom" />
      <ReadOnVisit hasUnread={unread > 0} />
    </div>
  );
}
