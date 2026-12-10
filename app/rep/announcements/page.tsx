import type { Metadata } from "next";
import Link from "next/link";
import { Pin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getRepContext, scopeOptions } from "@/lib/rep";
import { CATEGORY_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnnouncementForm } from "./announcement-form";
import { createAnnouncementAction, deleteAnnouncementAction, togglePinAction } from "./actions";

export const metadata: Metadata = { title: "Notices" };

interface Row {
  id: string;
  title: string;
  category: string;
  is_urgent: boolean;
  is_pinned: boolean;
  scope_type: string;
  class_id: string | null;
  faculty_id: string | null;
  department_ids: string[] | null;
  created_at: string;
  edited_at: string | null;
  edited_by_name: string | null;
  edited_by_role: string | null;
  author_name: string;
}

export default async function RepAnnouncementsPage() {
  const { assignments } = await getRepContext();
  const options = scopeOptions(assignments);
  const classIds = new Set(options.map((o) => o.class_id).filter(Boolean));
  const facultyIds = new Set(options.map((o) => o.faculty_id).filter(Boolean));

  const supabase = await createClient();
  const facultyList = options.map((o) => o.faculty_id).filter(Boolean) as string[];
  const { data: deptData } =
    facultyList.length > 0
      ? await supabase.from("departments").select("id, name, faculty_id").in("faculty_id", facultyList).order("name")
      : { data: [] };
  const departments = (deptData ?? []) as { id: string; name: string; faculty_id: string }[];
  const deptName = new Map(departments.map((d) => [d.id, d.name]));

  const { data } = await supabase
    .from("announcements")
    .select(
      "id, title, category, is_urgent, is_pinned, scope_type, class_id, faculty_id, department_ids, created_at, edited_at, edited_by_name, edited_by_role, author_name",
    )
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(50);

  const mine = ((data ?? []) as Row[]).filter(
    (a) => (a.class_id && classIds.has(a.class_id)) || (a.faculty_id && facultyIds.has(a.faculty_id)),
  );

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold">Post a notice</h1>
        <p className="mt-1 text-sm text-muted">Students see it in their Updates feed straight away.</p>
        <div className="mt-5">
          <AnnouncementForm action={createAnnouncementAction} options={options} departments={departments} submitLabel="Post notice" />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Your notices</h2>
        {mine.length === 0 ? (
          <p className="mt-3 text-muted">You have not posted anything yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {mine.map((a) => (
              <li key={a.id} className="rounded-lg border border-hairline bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {a.is_pinned ? (
                    <span className="inline-flex items-center gap-1 text-muted">
                      <Pin size={14} aria-hidden="true" /> Pinned
                    </span>
                  ) : null}
                  {a.is_urgent ? (
                    <span className="rounded-full border border-urgent/40 bg-urgent/5 px-2.5 py-0.5 font-medium text-urgent">
                      Urgent
                    </span>
                  ) : null}
                  <span className="rounded-full bg-accent-tint px-2.5 py-0.5 text-accent">
                    {CATEGORY_LABEL[a.category] ?? a.category}
                  </span>
                </div>
                <p className="mt-2 font-medium">{a.title}</p>
                <p className="mt-1 text-sm text-muted">
                  {a.scope_type === "faculty"
                    ? "Whole faculty, "
                    : a.scope_type === "departments"
                      ? `${(a.department_ids ?? []).map((id) => deptName.get(id) ?? "Department").join(", ")}, `
                      : ""}
                  posted by {a.author_name} {formatWhen(a.created_at)}
                  {a.edited_at
                    ? `, edited${a.edited_by_name ? ` by ${a.edited_by_name} (${a.edited_by_role})` : ""} ${formatWhen(a.edited_at)}`
                    : ""}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/rep/announcements/${a.id}/edit`}
                    className={cn(buttonVariants({ variant: "secondary" }), "h-10 px-4 text-sm")}
                  >
                    Edit
                  </Link>
                  <form action={togglePinAction}>
                    <input type="hidden" name="id" value={a.id} />
                    <input type="hidden" name="pinned" value={String(a.is_pinned)} />
                    <Button type="submit" variant="secondary" className="h-10 px-4 text-sm">
                      {a.is_pinned ? "Unpin" : "Pin"}
                    </Button>
                  </form>
                </div>

                <details className="mt-3">
                  <summary className="cursor-pointer text-sm text-muted">Delete this notice</summary>
                  <form action={deleteAnnouncementAction} className="mt-2 space-y-2">
                    <input type="hidden" name="id" value={a.id} />
                    <p className="text-sm text-muted">Students will no longer see it. This cannot be undone.</p>
                    <Button type="submit" variant="secondary" className="h-10 px-4 text-sm text-urgent">
                      Yes, delete
                    </Button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
