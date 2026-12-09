import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getRepContext, scopeOptions } from "@/lib/rep";
import { FaqForm, type FaqInitial } from "../../faq-form";
import { updateFaqAction } from "../../actions";

export const metadata: Metadata = { title: "Edit FAQ" };

export default async function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { assignments } = await getRepContext();
  const options = scopeOptions(assignments);

  const supabase = await createClient();
  const { data } = await supabase
    .from("faqs")
    .select("id, topic, question, answer, class_id, faculty_id")
    .eq("id", id)
    .maybeSingle();

  const row = data as (FaqInitial & { class_id: string | null; faculty_id: string | null }) | null;
  const allowed =
    row && options.some((o) => (row.class_id && o.class_id === row.class_id) || (row.faculty_id && o.faculty_id === row.faculty_id));
  if (!row || !allowed) notFound();

  return (
    <div>
      <Link href="/rep/faqs" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} aria-hidden="true" /> FAQs
      </Link>
      <h1 className="mt-3 text-2xl font-semibold">Edit FAQ</h1>
      <div className="mt-5">
        <FaqForm
          action={updateFaqAction}
          initial={{ id: row.id, topic: row.topic, question: row.question, answer: row.answer }}
          submitLabel="Save changes"
        />
      </div>
    </div>
  );
}
