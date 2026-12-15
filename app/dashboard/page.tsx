import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getHomePath } from "@/lib/home";
import { getShell } from "@/lib/shell";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Announcement } from "@/lib/types";
import { formatWhen } from "@/lib/format";
import { NoticeCard } from "@/components/notice-card";
import { cn } from "@/lib/utils";
import { RefreshIfStale } from "@/components/refresh-if-stale";

export const metadata: Metadata = { title: "Updates" };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "urgent", label: "Urgent" },
  { key: "registration", label: "Registration" },
  { key: "timetable", label: "Timetable" },
  { key: "exams", label: "Exams" },
] as const;

const CATEGORY_LABEL: Record<string, string> = {
  registration: "Registration",
  timetable: "Timetable",
  exams: "Exams",
  courses: "Courses",
};

const SCOPE_LABEL: Record<Announcement["scope_type"], string | undefined> = {
  class: undefined,
  faculty: "Whole faculty",
  departments: "For your department",
  university: "University-wide",
};

// If someone other than the author changed the notice, say who.
function editedLabel(n: Announcement) {
  if (!n.edited_at) return undefined;
  const when = formatWhen(n.edited_at);
  if (n.edited_by && n.edited_by !== n.author_id && n.edited_by_name) {
    return `Edited by ${n.edited_by_name}${n.edited_by_role ? `, ${n.edited_by_role}` : ""}, ${when}`;
  }
  return `Edited ${when}`;
}

function roleLabel(role: string) {
  return role === "Platform Admin" ? "ClassDesk team" : `Verified ${role}`;
}

export default async function UpdatesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = "all" } = await searchParams;

  // Reps start in their own workspace. Opening ClassDesk from the home screen, a bookmark or a link
  // sends them there. Moving to this page from inside the app (the Student view button) still works.
  const arrivedFrom = (await headers()).get("sec-fetch-site");
  if (arrivedFrom === "none" || arrivedFrom === "cross-site") {
    const home = await getHomePath();
    if (home !== "/dashboard") redirect(home);
  }

  const supabase = await createClient();
  const { classId, facultyId } = await getShell();

  // Row-level security decides what you may see. The filter below only tells the database where to look
  // (your class, your faculty, university-wide), so it never has to go through other classes' notices.
  let query = supabase
    .from("announcements")
    .select(
      "id, title, body, category, is_urgent, is_pinned, author_id, author_name, author_role, scope_type, created_at, edited_at, edited_by, edited_by_name, edited_by_role",
    )
    .or(
      [classId && `class_id.eq.${classId}`, facultyId && `faculty_id.eq.${facultyId}`, "scope_type.eq.university"]
        .filter(Boolean)
        .join(","),
    )
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(30);

  if (category === "urgent") query = query.eq("is_urgent", true);
  else if (["registration", "timetable", "exams"].includes(category)) query = query.eq("category", category);

  const { data, error } = await query;
  const notices = (data ?? []) as Announcement[];

  return (
    <div>
      <RefreshIfStale renderedAt={Date.now()} />
      <h1 className="text-2xl font-semibold">Updates</h1>

      <nav aria-label="Filter updates" className="-mx-4 mt-4 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          {FILTERS.map(({ key, label }) => {
            const active = category === key || (key === "all" && !FILTERS.some((f) => f.key === category));
            return (
              <li key={key}>
                <Link
                  href={key === "all" ? "/dashboard" : `/dashboard?category=${key}`}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center whitespace-nowrap rounded-full border px-4 text-sm",
                    active
                      ? "border-accent bg-accent-tint font-medium text-accent"
                      : "border-hairline text-muted hover:bg-accent-tint",
                  )}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-5 space-y-4">
        {error ? (
          <p role="alert" className="text-urgent">
            We could not load updates. Check your connection and refresh.
          </p>
        ) : null}

        {!error && notices.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline p-8 text-center">
            <p className="font-serif text-lg font-semibold">No updates here yet</p>
            <p className="mt-1 text-muted">
              When your class rep posts an official update, it will appear here.
            </p>
          </div>
        ) : null}

        {notices.map((n) => (
          <NoticeCard
            key={n.id}
            title={n.title}
            body={n.body}
            authorName={n.author_name}
            authorRole={roleLabel(n.author_role)}
            isUrgent={n.is_urgent}
            isPinned={n.is_pinned}
            categoryLabel={CATEGORY_LABEL[n.category]}
            scopeLabel={SCOPE_LABEL[n.scope_type]}
            postedLabel={formatWhen(n.created_at)}
            editedLabel={editedLabel(n)}
          />
        ))}
      </div>
    </div>
  );
}
