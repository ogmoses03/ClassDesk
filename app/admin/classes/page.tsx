import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { dbMessage } from "@/lib/safe";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Classes" };

interface ClassRow {
  class_id: string;
  dept_code: string;
  department: string;
  level: number;
  class_code: string | null;
  class_rep: string | null;
  assistants: number;
  students: number;
  pending_requests: number;
}

export default async function AdminClassesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_classes");

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Classes</h1>
        <p role="alert" className="mt-4 text-urgent">
          {dbMessage(error)}
        </p>
      </div>
    );
  }

  const rows = (data ?? []) as ClassRow[];
  const departments = Array.from(new Set(rows.map((r) => r.dept_code)));
  const withRep = rows.filter((r) => r.class_rep).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Classes</h1>
        <p className="mt-1 text-muted">
          {withRep} of {rows.length} classes have a Class Rep. Give a class its code only once its rep is approved. The first person in a class
          gets the code from you, joins, then requests Class Rep on their Profile.
        </p>
      </div>

      {departments.map((code) => {
        const list = rows.filter((r) => r.dept_code === code);
        return (
          <section key={code}>
            <h2 className="text-lg font-semibold">{list[0].department}</h2>
            <ul className="mt-3 divide-y divide-hairline overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-soft)]">
              {list.map((r) => (
                <li key={r.class_id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">
                        Part {r.level} <span className="text-sm font-normal text-muted">· {r.students} student{r.students === 1 ? "" : "s"}</span>
                      </p>
                      <p className={cn("mt-0.5 text-sm", r.class_rep ? "text-muted" : "text-urgent")}>
                        {r.class_rep ? `Class Rep: ${r.class_rep}` : "No Class Rep yet"}
                        {r.assistants > 0 ? ` · ${r.assistants} assistant${r.assistants === 1 ? "" : "s"}` : ""}
                      </p>
                      {r.pending_requests > 0 ? (
                        <p className="mt-0.5 text-sm font-medium text-accent">
                          {r.pending_requests} request{r.pending_requests === 1 ? "" : "s"} waiting in Requests
                        </p>
                      ) : null}
                    </div>
                    {r.class_code ? (
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="font-mono text-sm tracking-wide">{r.class_code}</span>
                        <CopyButton text={r.class_code} label="Copy code" />
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
