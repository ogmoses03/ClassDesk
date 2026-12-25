import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { namesFor } from "@/lib/admin";
import { formatWhen } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { decideRepAction, revokeRepAction } from "./actions";
import { cleanBanner } from "@/lib/safe";

export const metadata: Metadata = { title: "Rep requests" };

interface Row {
  id: string;
  user_id: string;
  role: "class_rep" | "assistant_rep" | "faculty_rep";
  status: "pending" | "approved";
  requested_at: string;
  classes: { level: number; departments: { name: string } } | null;
  faculties: { name: string } | null;
}

const ROLE_LABEL = { class_rep: "Class Rep", assistant_rep: "Assistant Class Rep", faculty_rep: "Faculty Rep" } as const;

export default async function AdminRequestsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("rep_assignments")
    .select("id, user_id, role, status, requested_at, classes(level, departments(name)), faculties(name)")
    .in("status", ["pending", "approved"])
    .order("requested_at", { ascending: false })
    .limit(100);

  const { data: newFeedback } = await supabase.rpc("admin_feedback_new_count");
  const newCount = typeof newFeedback === "number" ? newFeedback : 0;

  const rows = (data ?? []) as unknown as Row[];
  const names = await namesFor(rows.map((r) => r.user_id));

  const where = (r: Row) =>
    r.role === "faculty_rep" ? (r.faculties?.name ?? "Faculty") : r.classes ? `${r.classes.departments.name}, Part ${r.classes.level}` : "";

  const pending = rows.filter((r) => r.status === "pending");
  const approved = rows.filter((r) => r.status === "approved");

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/feedback" className="inline-flex h-9 items-center gap-2 rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-accent">
          Feedback
          {newCount > 0 ? (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-contrast">{newCount}</span>
          ) : null}
        </Link>
        <Link href="/admin/health" className="inline-flex h-9 items-center rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-accent">
          System health
        </Link>
      </div>

      {error ? (
        <p role="alert" className="rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {cleanBanner(error)}
        </p>
      ) : null}

      <section>
        <h1 className="text-2xl font-semibold">Rep requests</h1>
        {pending.length === 0 ? (
          <p className="mt-3 text-muted">No requests are waiting.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {pending.map((r) => {
              const who = names.get(r.user_id);
              return (
                <li key={r.id} className="rounded-lg border border-hairline bg-surface p-4">
                  <p className="font-medium">{who?.full_name ?? "Unknown student"}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {ROLE_LABEL[r.role]}, {where(r)}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">Requested {formatWhen(r.requested_at)}</p>
                  <div className="mt-3 flex gap-2">
                    <form action={decideRepAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="decision" value="approve" />
                      <Button type="submit" className="h-10 px-4 text-sm">
                        Approve
                      </Button>
                    </form>
                    <form action={decideRepAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="decision" value="reject" />
                      <Button type="submit" variant="secondary" className="h-10 px-4 text-sm">
                        Reject
                      </Button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Current reps</h2>
        {approved.length === 0 ? (
          <p className="mt-3 text-muted">No approved reps yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {approved.map((r) => {
              const who = names.get(r.user_id);
              return (
                <li key={r.id} className="rounded-lg border border-hairline bg-surface p-4">
                  <p className="font-medium">{who?.full_name ?? "Unknown student"}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {ROLE_LABEL[r.role]}, {where(r)}
                  </p>
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm text-muted">Remove this role</summary>
                    <form action={revokeRepAction} className="mt-2 space-y-2">
                      <input type="hidden" name="id" value={r.id} />
                      <p className="text-sm text-muted">They lose rep access immediately and are notified.</p>
                      <Button type="submit" variant="secondary" className="h-10 px-4 text-sm text-urgent">
                        Yes, remove
                      </Button>
                    </form>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
