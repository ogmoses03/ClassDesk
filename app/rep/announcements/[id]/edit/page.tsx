import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getRepContext, scopeOptions } from "@/lib/rep";
import { AnnouncementForm, type AnnouncementInitial } from "../../announcement-form";
import { updateAnnouncementAction } from "../../actions";

export const metadata: Metadata = { title: "Edit notice" };

export default async function EditAnnouncementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { assignments } = await getRepContext();
  const options = scopeOptions(assignments);

  const supabase = await createClient();
  const { data } = await supabase
    .from("announcements")
    .select("id, title, body, category, is_urgent, is_pinned, class_id, faculty_id")
    .eq("id", id)
    .maybeSingle();

  const row = data as (AnnouncementInitial & { class_id: string | null; faculty_id: string | null }) | null;
  const allowed =
    row && options.some((o) => (row.class_id && o.class_id === row.class_id) || (row.faculty_id && o.faculty_id === row.faculty_id));
  if (!row || !allowed) notFound();

  return (
    <div>
      <Link href="/rep/announcements" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} aria-hidden="true" /> Notices
      </Link>
      <h1 className="mt-3 text-2xl font-semibold">Edit notice</h1>
      <p className="mt-1 text-sm text-muted">Students will see an &quot;Edited&quot; time on the notice once you save changes to the text.</p>
      <div className="mt-5">
        <AnnouncementForm
          action={updateAnnouncementAction}
          initial={{
            id: row.id,
            title: row.title,
            body: row.body,
            category: row.category,
            is_urgent: row.is_urgent,
            is_pinned: row.is_pinned,
          }}
          submitLabel="Save changes"
        />
      </div>
    </div>
  );
}
