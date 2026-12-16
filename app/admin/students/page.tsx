import type { Metadata } from "next";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatWhen } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cleanBanner, dbMessage } from "@/lib/safe";
import { deleteStudentAction } from "./actions";

export const metadata: Metadata = { title: "Students" };

interface Student {
  id: string;
  full_name: string;
  matric_number: string;
  reg_number: string | null;
  phone_number: string | null;
  status: string;
  department: string;
  level: number;
  blocked_until: string | null;
  created_at: string;
}

export default async function AdminStudentsPage({ searchParams }: { searchParams: Promise<{ q?: string; error?: string; deleted?: string }> }) {
  const { q = "", error: actionError, deleted } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_students", { p_query: q.trim() || null });
  const students = (data ?? []) as Student[];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Students</h1>
      <p className="mt-1 text-sm text-muted">
        Phone numbers are visible only here. Showing the latest 50 matches.
      </p>

      <form action="/admin/students" method="get" role="search" className="mt-5 flex gap-2">
        <Input type="search" name="q" defaultValue={q} placeholder="Search by name, matric or reg number" aria-label="Search students" />
        <Button type="submit" variant="secondary" aria-label="Search">
          <Search size={18} aria-hidden="true" />
        </Button>
      </form>

      <div className="mt-5">
        {cleanBanner(actionError) ? (
          <p role="alert" className="mb-3 text-urgent">
            {cleanBanner(actionError)}
          </p>
        ) : null}
        {deleted ? <p className="mb-3 text-resolved">Account deleted.</p> : null}
        {error ? (
          <p role="alert" className="text-urgent">
            {dbMessage(error)}
          </p>
        ) : null}
        {!error && students.length === 0 ? <p className="text-muted">No students found.</p> : null}

        {students.length > 0 ? (
          <ul className="divide-y divide-hairline rounded-lg border border-hairline bg-surface">
            {students.map((s) => (
              <li key={s.id} className="px-4 py-3">
                <p className="font-medium">{s.full_name}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {s.matric_number}, {s.reg_number ?? "no reg number"}, {s.department}, Part {s.level}
                </p>
                <p className="mt-0.5 text-sm">
                  {s.phone_number ? (
                    <a href={`tel:${s.phone_number}`} className="text-accent underline underline-offset-4">
                      {s.phone_number}
                    </a>
                  ) : (
                    <span className="text-muted">No phone number yet</span>
                  )}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {s.status === "active" ? "Active" : s.status === "alumni" ? "Alumni" : "Removed"}, joined{" "}
                  {formatWhen(s.created_at)}
                  {s.blocked_until && new Date(s.blocked_until) > new Date()
                    ? `, paused until ${formatWhen(s.blocked_until)}`
                    : ""}
                </p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-medium text-urgent">Delete account</summary>
                  <form action={deleteStudentAction} className="mt-2 flex gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <Input name="confirm" placeholder="Type DELETE" autoComplete="off" aria-label="Type DELETE to confirm" />
                    <Button type="submit" variant="secondary">
                      Delete
                    </Button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
