import type { Metadata } from "next";
import { ChevronDown, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { cleanBanner, dbMessage } from "@/lib/safe";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  addDepartmentsAction,
  createFacultyAction,
  deleteDepartmentAction,
  deleteFacultyAction,
  renameFacultyAction,
  updateDepartmentAction,
} from "./actions";

export const metadata: Metadata = { title: "Faculties" };

interface ClassRow {
  faculty_id: string;
  faculty: string;
  department_id: string;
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

const HIDE_MARKER = "list-none [&::-webkit-details-marker]:hidden";

function DepartmentsHelp() {
  return (
    <p className="text-sm text-muted">
      One department per line as <span className="font-medium text-ink">Name, CODE</span>. The code is 2 to 5 letters and must be unique. Every
      department automatically gets Parts 1 to 5, each with its own class code.
    </p>
  );
}

// A small closed-by-default panel (used for Edit and Delete under each faculty and department).
function Panel({ title, danger, children }: { title: string; danger?: boolean; children: React.ReactNode }) {
  return (
    <details className="group/panel rounded-xl border border-hairline">
      <summary className={cn("flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm font-medium", HIDE_MARKER, danger ? "text-urgent" : "text-accent")}>
        {title}
        <ChevronDown size={14} aria-hidden="true" className="transition-transform group-open/panel:rotate-180" />
      </summary>
      <div className="space-y-3 border-t border-hairline px-3 pb-3 pt-3">{children}</div>
    </details>
  );
}

function ConfirmDelete({ what, action, idName, id }: { what: string; action: (formData: FormData) => Promise<void>; idName: string; id: string }) {
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name={idName} value={id} />
      <p className="text-sm text-muted">
        This only works when {what} is completely empty: no students, chats, reps, notices or FAQs. If anything is in use, you will be told exactly what, and
        nothing is deleted.
      </p>
      <Input name="confirm" placeholder="Type DELETE" autoComplete="off" aria-label="Type DELETE to confirm" />
      <Button type="submit" variant="secondary" className="text-urgent">
        Delete
      </Button>
    </form>
  );
}

export default async function AdminFacultiesPage({ searchParams }: { searchParams: Promise<{ error?: string; done?: string }> }) {
  const { error: actionError, done } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_classes");

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Faculties</h1>
        <p role="alert" className="mt-4 text-urgent">
          {dbMessage(error)}
        </p>
      </div>
    );
  }

  const rows = (data ?? []) as ClassRow[];
  const facultyIds = Array.from(new Set(rows.map((r) => r.faculty_id)));
  const withRep = rows.filter((r) => r.class_rep).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Faculties</h1>
        <p className="mt-1 text-muted">
          {withRep} of {rows.length} classes have a Class Rep. Give a class its code only once its rep is approved. The first person in a class gets the
          code from you, joins, then requests Class Rep on their Profile.
        </p>
      </div>

      {cleanBanner(done) ? (
        <p role="status" className="rounded-xl border border-resolved/40 bg-resolved/5 px-3 py-2 text-sm text-resolved">
          {cleanBanner(done)}
        </p>
      ) : null}
      {cleanBanner(actionError) ? (
        <p role="alert" className="rounded-xl border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {cleanBanner(actionError)}
        </p>
      ) : null}

      <details open={Boolean(actionError)} className="group/new rounded-2xl bg-surface shadow-[var(--shadow-soft)]">
        <summary className={cn("flex cursor-pointer items-center justify-between gap-3 px-4 py-3 font-medium", HIDE_MARKER)}>
          <span className="flex items-center gap-2">
            <Plus size={18} aria-hidden="true" /> Add a faculty
          </span>
          <ChevronDown size={18} aria-hidden="true" className="text-muted transition-transform group-open/new:rotate-180" />
        </summary>
        <form action={createFacultyAction} className="space-y-3 border-t border-hairline px-4 pb-4 pt-3">
          <div className="space-y-1.5">
            <label htmlFor="faculty-name" className="block text-sm font-medium">
              Faculty name
            </label>
            <Input id="faculty-name" name="name" required maxLength={120} placeholder="Faculty of Engineering" autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="faculty-departments" className="block text-sm font-medium">
              Departments
            </label>
            <Textarea
              id="faculty-departments"
              name="departments"
              required
              rows={5}
              placeholder={"Civil Engineering, CVE\nElectrical Engineering, EEE"}
              autoCapitalize="words"
              spellCheck={false}
            />
            <DepartmentsHelp />
          </div>
          <Button type="submit">Create faculty</Button>
        </form>
      </details>

      {facultyIds.map((fid) => {
        const list = rows.filter((r) => r.faculty_id === fid);
        const depts = Array.from(new Set(list.map((r) => r.dept_code)));
        const facultyReps = list.filter((r) => r.class_rep).length;
        const facultyStudents = list.reduce((sum, r) => sum + r.students, 0);

        return (
          <details key={fid} open className="group/fac">
            <summary className={cn("flex cursor-pointer items-center justify-between gap-3 py-1", HIDE_MARKER)}>
              <span className="min-w-0">
                <span className="block font-serif text-xl font-semibold">{list[0].faculty}</span>
                <span className="block text-sm text-muted">
                  {depts.length} department{depts.length === 1 ? "" : "s"} · {facultyReps} of {list.length} classes have a rep · {facultyStudents} student
                  {facultyStudents === 1 ? "" : "s"}
                </span>
              </span>
              <ChevronDown size={20} aria-hidden="true" className="shrink-0 text-muted transition-transform group-open/fac:rotate-180" />
            </summary>

            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <Panel title="Rename faculty">
                  <form action={renameFacultyAction} className="space-y-3">
                    <input type="hidden" name="faculty_id" value={fid} />
                    <Input name="name" defaultValue={list[0].faculty} required maxLength={120} aria-label="Faculty name" autoComplete="off" />
                    <Button type="submit">Save</Button>
                  </form>
                </Panel>
                <Panel title="Delete faculty" danger>
                  <ConfirmDelete what="the faculty and all its departments" action={deleteFacultyAction} idName="faculty_id" id={fid} />
                </Panel>
              </div>

              {depts.map((code) => {
                const classes = list.filter((r) => r.dept_code === code);
                const reps = classes.filter((r) => r.class_rep).length;
                const students = classes.reduce((sum, r) => sum + r.students, 0);
                const waiting = classes.reduce((sum, r) => sum + r.pending_requests, 0);

                return (
                  <details key={code} className="group/dept overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-soft)]">
                    <summary className={cn("flex cursor-pointer items-center justify-between gap-3 px-4 py-3", HIDE_MARKER)}>
                      <span className="min-w-0">
                        <span className="block font-medium">
                          {classes[0].department} <span className="text-sm font-normal text-muted">({code})</span>
                        </span>
                        <span className="block text-sm text-muted">
                          {reps} of {classes.length} classes have a rep · {students} student{students === 1 ? "" : "s"}
                          {waiting > 0 ? <span className="font-medium text-accent"> · {waiting} request{waiting === 1 ? "" : "s"} waiting</span> : null}
                        </span>
                      </span>
                      <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-muted transition-transform group-open/dept:rotate-180" />
                    </summary>

                    <ul className="divide-y divide-hairline border-t border-hairline">
                      {classes.map((r) => (
                        <li key={r.class_id} className="px-4 py-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-medium">
                                Part {r.level}{" "}
                                <span className="text-sm font-normal text-muted">
                                  · {r.students} student{r.students === 1 ? "" : "s"}
                                </span>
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

                    <div className="grid gap-2 border-t border-hairline p-3">
                      <Panel title="Edit department">
                        <form action={updateDepartmentAction} className="space-y-3">
                          <input type="hidden" name="department_id" value={classes[0].department_id} />
                          <div className="space-y-1.5">
                            <label className="block text-sm font-medium">Name</label>
                            <Input name="name" defaultValue={classes[0].department} required maxLength={120} autoComplete="off" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="block text-sm font-medium">Code</label>
                            <Input
                              name="code"
                              defaultValue={code}
                              maxLength={5}
                              pattern="[A-Za-z]{2,5}"
                              autoCapitalize="characters"
                              readOnly={students > 0}
                              className={cn(students > 0 && "opacity-60")}
                              autoComplete="off"
                            />
                            <p className="text-sm text-muted">
                              {students > 0
                                ? "The code is locked because this department has students (their class codes start with it). You can still rename it."
                                : "2 to 5 letters. Changing it remakes this department's class codes, which is safe while it has no students."}
                            </p>
                          </div>
                          <Button type="submit">Save</Button>
                        </form>
                      </Panel>
                      <Panel title="Delete department" danger>
                        <ConfirmDelete what="the department" action={deleteDepartmentAction} idName="department_id" id={classes[0].department_id} />
                      </Panel>
                    </div>
                  </details>
                );
              })}

              <details className="group/add rounded-2xl border border-dashed border-hairline">
                <summary className={cn("flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-accent", HIDE_MARKER)}>
                  <span className="flex items-center gap-2">
                    <Plus size={16} aria-hidden="true" /> Add departments to this faculty
                  </span>
                  <ChevronDown size={16} aria-hidden="true" className="transition-transform group-open/add:rotate-180" />
                </summary>
                <form action={addDepartmentsAction} className="space-y-3 px-4 pb-4 pt-1">
                  <input type="hidden" name="faculty_id" value={fid} />
                  <Textarea
                    name="departments"
                    required
                    rows={4}
                    aria-label="Departments to add"
                    placeholder={"Data Science, DSC"}
                    autoCapitalize="words"
                    spellCheck={false}
                  />
                  <DepartmentsHelp />
                  <Button type="submit" variant="secondary">
                    Add departments
                  </Button>
                </form>
              </details>
            </div>
          </details>
        );
      })}
    </div>
  );
}
