import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { namesFor } from "@/lib/admin";
import { formatWhen } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { decideTransferAction, extendBlockAction, liftBlockAction } from "./actions";
import { cleanBanner } from "@/lib/safe";

export const metadata: Metadata = { title: "Moderation" };

interface Flag {
  id: string;
  student_id: string;
  flagged_by: string;
  reason: string | null;
  blocked_until: string;
  created_at: string;
}

interface Transfer {
  id: string;
  student_id: string;
  cross_faculty: boolean;
  created_at: string;
  from_class: { level: number; departments: { name: string } } | null;
  to_class: { level: number; departments: { name: string } } | null;
}

export default async function AdminModerationPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const supabase = await createClient();

  const [flagsResult, transfersResult] = await Promise.all([
    supabase
      .from("student_flags")
      .select("id, student_id, flagged_by, reason, blocked_until, created_at")
      .is("lifted_at", null)
      .gt("blocked_until", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("transfer_requests")
      .select(
        "id, student_id, cross_faculty, created_at, from_class:classes!from_class_id(level, departments(name)), to_class:classes!to_class_id(level, departments(name))",
      )
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(50),
  ]);

  const flags = (flagsResult.data ?? []) as Flag[];
  const transfers = (transfersResult.data ?? []) as unknown as Transfer[];
  const names = await namesFor([...flags.flatMap((f) => [f.student_id, f.flagged_by]), ...transfers.map((t) => t.student_id)]);

  const classLabel = (c: Transfer["from_class"]) => (c ? `${c.departments.name}, Part ${c.level}` : "Unknown class");

  return (
    <div className="space-y-10">
      {error ? (
        <p role="alert" className="rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {cleanBanner(error)}
        </p>
      ) : null}

      <section>
        <h1 className="text-2xl font-semibold">Paused students</h1>
        <p className="mt-1 text-sm text-muted">Reps can pause a student for 7 days. You can lift or extend it.</p>
        {flags.length === 0 ? (
          <p className="mt-3 text-muted">Nobody is paused right now.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {flags.map((f) => (
              <li key={f.id} className="rounded-lg border border-hairline bg-surface p-4">
                <p className="font-medium">{names.get(f.student_id)?.full_name ?? "Unknown student"}</p>
                <p className="mt-0.5 text-sm text-muted">
                  Paused by {names.get(f.flagged_by)?.full_name ?? "a rep"} until {formatWhen(f.blocked_until)}
                </p>
                {f.reason ? <p className="mt-1 text-sm">Reason: {f.reason}</p> : null}
                <div className="mt-3 flex gap-2">
                  <form action={liftBlockAction}>
                    <input type="hidden" name="student_id" value={f.student_id} />
                    <Button type="submit" variant="secondary" className="h-10 px-4 text-sm">
                      Lift now
                    </Button>
                  </form>
                  <form action={extendBlockAction}>
                    <input type="hidden" name="student_id" value={f.student_id} />
                    <Button type="submit" variant="secondary" className="h-10 px-4 text-sm">
                      Pause 7 more days
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Transfer requests</h2>
        <p className="mt-1 text-sm text-muted">
          Moves to another faculty are decided here. Moves within a faculty are normally decided by the Faculty Rep.
        </p>
        {transfers.length === 0 ? (
          <p className="mt-3 text-muted">No transfers are waiting.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {transfers.map((t) => (
              <li key={t.id} className="rounded-lg border border-hairline bg-surface p-4">
                <p className="font-medium">{names.get(t.student_id)?.full_name ?? "Unknown student"}</p>
                <p className="mt-0.5 text-sm text-muted">
                  From {classLabel(t.from_class)} to {classLabel(t.to_class)}
                  {t.cross_faculty ? ", different faculty" : ", same faculty"}
                </p>
                <p className="mt-0.5 text-sm text-muted">Requested {formatWhen(t.created_at)}</p>
                <div className="mt-3 flex gap-2">
                  <form action={decideTransferAction}>
                    <input type="hidden" name="id" value={t.id} />
                    <input type="hidden" name="decision" value="approve" />
                    <Button type="submit" className="h-10 px-4 text-sm">
                      Approve
                    </Button>
                  </form>
                  <form action={decideTransferAction}>
                    <input type="hidden" name="id" value={t.id} />
                    <input type="hidden" name="decision" value="reject" />
                    <Button type="submit" variant="secondary" className="h-10 px-4 text-sm">
                      Reject
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
