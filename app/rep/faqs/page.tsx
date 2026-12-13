import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getRepContext, scopeOptions } from "@/lib/rep";
import { TOPIC_LABEL } from "@/lib/labels";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FaqForm } from "./faq-form";
import { createFaqAction, deleteFaqAction, moveFaqAction, toggleArchiveAction } from "./actions";

export const metadata: Metadata = { title: "FAQ manager" };

interface Row {
  id: string;
  question: string;
  topic: string;
  is_archived: boolean;
  scope_type: string;
  class_id: string | null;
  faculty_id: string | null;
  department_ids: string[] | null;
}

export default async function RepFaqsPage() {
  const { assignments } = await getRepContext();
  const options = scopeOptions(assignments);

  const supabase = await createClient();
  const facultyList = options.map((o) => o.faculty_id).filter(Boolean) as string[];
  const { data: deptData } =
    facultyList.length > 0
      ? await supabase.from("departments").select("id, name, faculty_id").in("faculty_id", facultyList).order("name")
      : { data: [] };
  const departments = (deptData ?? []) as { id: string; name: string; faculty_id: string }[];
  const deptName = new Map(departments.map((d) => [d.id, d.name]));

  const { data } = await supabase
    .from("faqs")
    .select("id, question, topic, is_archived, scope_type, class_id, faculty_id, department_ids")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(200);

  const rows = (data ?? []) as Row[];

  // One list per place the rep manages (their class, their faculty), in display order.
  const groups = options.map((o) => ({
    option: o,
    items: rows.filter((r) => (o.class_id ? r.class_id === o.class_id : r.faculty_id === o.faculty_id)),
  }));

  return (
    <div className="space-y-10">
      <h1 className="flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold">
        FAQs <span className="font-sans text-sm font-normal text-muted">Frequently Asked Questions</span>
      </h1>

      <section>
        <h2 className="text-xl font-semibold">Add a FAQ</h2>
        <p className="mt-1 text-sm text-muted">
          Good answers save everyone time. You can also publish straight from a question in your inbox.
        </p>
        <div className="mt-5">
          <FaqForm action={createFaqAction} options={options} departments={departments} submitLabel="Publish FAQ" />
        </div>
      </section>

      {groups.map(({ option, items }) => (
        <section key={option.value}>
          <h2 className="text-xl font-semibold">{option.label}</h2>
          {items.length === 0 ? (
            <p className="mt-3 text-muted">No FAQs yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {items.map((f) => (
                <li key={f.id} className={cn("rounded-lg border border-hairline bg-surface p-4", f.is_archived && "opacity-70")}>
                  <p className="font-medium">{f.question}</p>
                  <p className="mt-1 text-sm text-muted">
                    {TOPIC_LABEL[f.topic] ?? f.topic}
                    {f.scope_type === "departments"
                      ? `, for ${(f.department_ids ?? []).map((id) => deptName.get(id) ?? "a department").join(", ")}`
                      : ""}
                    {f.is_archived ? ", archived (hidden from students)" : ""}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <form action={moveFaqAction}>
                      <input type="hidden" name="id" value={f.id} />
                      <input type="hidden" name="direction" value="up" />
                      <Button type="submit" variant="secondary" className="size-10 px-0" aria-label="Move up">
                        <ArrowUp size={18} aria-hidden="true" />
                      </Button>
                    </form>
                    <form action={moveFaqAction}>
                      <input type="hidden" name="id" value={f.id} />
                      <input type="hidden" name="direction" value="down" />
                      <Button type="submit" variant="secondary" className="size-10 px-0" aria-label="Move down">
                        <ArrowDown size={18} aria-hidden="true" />
                      </Button>
                    </form>
                    <Link
                      href={`/rep/faqs/${f.id}/edit`}
                      className={cn(buttonVariants({ variant: "secondary" }), "h-10 px-4 text-sm")}
                    >
                      Edit
                    </Link>
                    <form action={toggleArchiveAction}>
                      <input type="hidden" name="id" value={f.id} />
                      <input type="hidden" name="archived" value={String(f.is_archived)} />
                      <Button type="submit" variant="secondary" className="h-10 px-4 text-sm">
                        {f.is_archived ? "Restore" : "Archive"}
                      </Button>
                    </form>
                  </div>

                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm text-muted">Delete this FAQ</summary>
                    <form action={deleteFaqAction} className="mt-2 space-y-2">
                      <input type="hidden" name="id" value={f.id} />
                      <p className="text-sm text-muted">
                        Students will no longer see it, and it cannot be brought back. Use Archive to hide it for now instead.
                      </p>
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
      ))}
    </div>
  );
}
