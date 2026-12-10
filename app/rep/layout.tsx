import { redirect } from "next/navigation";
import Link from "next/link";
import { getRepContext, ROLE_LABEL } from "@/lib/rep";
import { getViewer } from "@/lib/viewer";
import { Wordmark } from "@/components/wordmark";
import { RepNav } from "@/components/rep-nav";

export default async function RepLayout({ children }: { children: React.ReactNode }) {
  const { user, assignments } = await getRepContext();

  if (!user) redirect("/login");
  // Only verified reps get in. Everyone else goes back to the student area.
  if (assignments.length === 0) redirect("/dashboard");

  const { profile } = await getViewer();
  if (profile && !profile.has_phone) redirect("/onboarding/phone");

  const first = assignments[0];
  const where =
    first.role === "faculty_rep"
      ? (first.faculties?.name ?? "Faculty")
      : first.classes
        ? `${first.classes.departments.name}, Part ${first.classes.level}`
        : "Your class";

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      <aside className="hidden border-r border-hairline p-6 md:block">
        <Wordmark href="/rep" />
        <RepNav variant="side" />
        <Link href="/dashboard" className="mt-8 block text-sm text-muted underline underline-offset-4">
          Switch to student view
        </Link>
      </aside>

      <div className="flex min-h-dvh flex-col pb-24 md:pb-0">
        <header className="sticky top-0 z-10 border-b border-hairline bg-paper/95 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur">
          <div className="mx-auto flex w-full max-w-2xl items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-serif text-lg font-semibold">Rep workspace</p>
              <p className="mt-0.5 truncate text-sm text-muted">
                {ROLE_LABEL[first.role]}, {where}
              </p>
            </div>
            <Link
              href="/dashboard"
              className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-accent hover:bg-accent-tint md:hidden"
            >
              Student view
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">{children}</main>
      </div>

      <RepNav variant="bottom" />
    </div>
  );
}
