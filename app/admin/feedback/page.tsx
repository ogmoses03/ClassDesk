import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { cleanBanner, dbMessage } from "@/lib/safe";
import { deviceLabel } from "@/lib/device";
import { formatWhen } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { updateFeedbackAction } from "./actions";

export const metadata: Metadata = { title: "Feedback" };

interface Item {
  id: string;
  kind: "bug" | "idea" | "comment";
  message: string;
  page: string | null;
  user_agent: string | null;
  status: "new" | "seen" | "done";
  admin_reply: string | null;
  created_at: string;
  replied_at: string | null;
  who: string | null;
  class_label: string | null;
}

const KIND_LABEL = { bug: "Bug", idea: "Idea", comment: "Comment" } as const;
const FILTERS = [
  { key: "new", label: "New" },
  { key: "all", label: "All" },
  { key: "done", label: "Done" },
] as const;

export default async function AdminFeedbackPage({ searchParams }: { searchParams: Promise<{ status?: string; error?: string }> }) {
  const { status = "new", error: actionError } = await searchParams;
  const filter = FILTERS.some((f) => f.key === status) ? status : "new";

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_feedback", { p_status: filter });
  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Feedback</h1>
        <p role="alert" className="mt-4 text-urgent">
          {dbMessage(error)}
        </p>
      </div>
    );
  }
  const items = (data ?? []) as Item[];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Feedback</h1>
        <p className="mt-1 text-muted">Bug reports, ideas and comments from students and reps.</p>
      </div>

      <nav aria-label="Filter" className="flex gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={`/admin/feedback?status=${f.key}`}
            className={cn(
              "inline-flex h-8 items-center rounded-full border px-3.5 text-sm",
              filter === f.key ? "border-accent bg-accent text-accent-contrast" : "border-hairline bg-surface text-muted",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {cleanBanner(actionError) ? (
        <p role="alert" className="rounded-xl border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {cleanBanner(actionError)}
        </p>
      ) : null}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-hairline p-8 text-center text-muted">Nothing here.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((m) => (
            <li key={m.id} className="rounded-2xl bg-surface p-4 shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between gap-2 text-xs text-muted">
                <span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 font-semibold",
                      m.kind === "bug" ? "bg-urgent/10 text-urgent" : "bg-accent-tint text-accent",
                    )}
                  >
                    {KIND_LABEL[m.kind]}
                  </span>
                  {m.status === "new" ? <span className="ml-2 font-semibold text-accent">New</span> : <span className="ml-2">{m.status === "done" ? "Done" : "Seen"}</span>}
                </span>
                <span>{formatWhen(m.created_at)}</span>
              </div>

              <p className="mt-2 text-sm font-medium">
                {m.who ?? "Deleted account"}
                {m.class_label ? <span className="font-normal text-muted"> · {m.class_label}</span> : null}
              </p>
              <p className="mt-1 whitespace-pre-line break-words text-sm">{m.message}</p>
              <p className="mt-2 text-xs text-muted">
                {deviceLabel(m.user_agent)}
                {m.page ? ` · from ${m.page}` : ""}
              </p>

              {m.admin_reply ? (
                <div className="mt-3 rounded-xl bg-accent-tint px-3 py-2 text-sm">
                  <p className="text-xs font-semibold text-accent">Your reply{m.replied_at ? `, ${formatWhen(m.replied_at)}` : ""}</p>
                  <p className="mt-0.5 whitespace-pre-line break-words">{m.admin_reply}</p>
                </div>
              ) : null}

              <form action={updateFeedbackAction} className="mt-3 space-y-2">
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="back" value={filter} />
                <Textarea name="reply" rows={2} maxLength={1000} placeholder="Write a short reply (the person gets a notification)" aria-label="Reply" />
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" name="status" value="done">
                    Send and mark done
                  </Button>
                  {m.status === "new" ? (
                    <Button type="submit" name="status" value="seen" variant="secondary">
                      Mark seen
                    </Button>
                  ) : null}
                  {m.status !== "done" ? (
                    <Button type="submit" name="status" value="done" variant="secondary" formNoValidate>
                      Mark done
                    </Button>
                  ) : (
                    <Button type="submit" name="status" value="new" variant="secondary">
                      Reopen
                    </Button>
                  )}
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
