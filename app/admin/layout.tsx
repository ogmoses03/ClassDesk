import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin";
import { Wordmark } from "@/components/wordmark";
import { AdminNav } from "@/components/admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin } = await getAdminContext();

  if (!user) redirect("/login");
  // Only the Super Admin gets in. Everyone else goes back to the student area.
  if (!isAdmin) redirect("/dashboard");

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      <aside className="hidden border-r border-hairline p-6 md:block">
        <Wordmark href="/admin" />
        <AdminNav variant="side" />
        <Link href="/dashboard" className="mt-8 block text-sm text-muted underline underline-offset-4">
          Switch to student view
        </Link>
      </aside>

      <div className="flex min-h-dvh flex-col pb-24 md:pb-0">
        <header className="sticky top-0 z-10 border-b border-hairline bg-paper/95 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
            <p className="font-serif text-lg font-semibold">Admin panel</p>
            <Link
              href="/dashboard"
              className="rounded-md px-3 py-2 text-sm font-medium text-accent hover:bg-accent-tint md:hidden"
            >
              Student view
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">{children}</main>
      </div>

      <AdminNav variant="bottom" />
    </div>
  );
}
