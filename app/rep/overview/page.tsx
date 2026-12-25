import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getRepContext, ROLE_LABEL } from "@/lib/rep";
import { startOfTodayLagos } from "@/lib/format";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { regenerateCodeAction } from "../actions";
import { StatusForm } from "../status-form";
import { RefreshIfStale } from "@/components/refresh-if-stale";
import { PushSetup } from "@/components/push-setup";

export const metadata: Metadata = { title: "Rep overview" };

export default async function RepOverviewPage() {
  const { user, assignments } = await getRepContext();
  const supabase = await createClient();

  const classAssignments = assignments.filter((a) => a.class_id && a.classes);
  const classIds = classAssignments.map((a) => a.class_id as string);

  const [statusRes, pendingRes, resolvedRes, pinnedRes, codesRes] = await Promise.all([
    supabase.from("rep_status").select("mode, auto_reply, until_at").eq("user_id", user!.id).maybeSingle(),
    supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "resolved")
      .gte("resolved_at", startOfTodayLagos()),
    supabase.from("announcements").select("id", { count: "exact", head: true }).eq("is_pinned", true),
    classIds.length > 0
      ? supabase.from("class_codes").select("class_id, code").in("class_id", classIds)
      : Promise.resolve({ data: [] as { class_id: string; code: string }[] }),
  ]);

  const saved = statusRes.data as { mode: string; auto_reply: string | null; until_at: string | null } | null;
  // If the chosen time has passed, you are Active again.
  const ended = Boolean(saved?.until_at && new Date(saved.until_at).getTime() <= Date.now());
  const mode = ended ? "active" : (saved?.mode ?? "active");
  const autoReply = ended ? "" : (saved?.auto_reply ?? "");
  const until = ended ? null : (saved?.until_at ?? null);
  const codes = new Map(((codesRes.data ?? []) as { class_id: string; code: string }[]).map((c) => [c.class_id, c.code]));

  const tiles = [
    { label: "Unanswered", value: pendingRes.count ?? 0, href: "/rep/inbox" },
    { label: "Resolved today", value: resolvedRes.count ?? 0, href: "/rep/inbox?status=resolved" },
    { label: "Pinned notices", value: pinnedRes.count ?? 0, href: "/rep/announcements" },
  ];

  return (
    <div className="space-y-10">
      <RefreshIfStale renderedAt={Date.now()} />
      <section>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <ul className="mt-4 grid grid-cols-3 gap-3">
          {tiles.map((t) => (
            <li key={t.label}>
              <Link
                href={t.href}
                className="block rounded-lg border border-hairline bg-surface p-3 hover:bg-accent-tint"
              >
                <span className="block font-serif text-3xl font-semibold">{t.value}</span>
                <span className="mt-1 block text-sm text-muted">{t.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Your status</h2>
        <p className="mt-1 text-sm text-muted">Students see this at the top of their screen.</p>
        <div className="mt-4">
          <StatusForm currentMode={mode} currentReply={autoReply} currentUntil={until} />
        </div>
      </section>

      {classAssignments.length > 0 ? (
        <section>
          <h2 className="text-xl font-semibold">Class code</h2>
          <p className="mt-1 text-sm text-muted">
            Share this code with your class so students join the right department and part.
          </p>
          <ul className="mt-4 space-y-3">
            {classAssignments.map((a) => (
              <li key={a.id} className="rounded-lg border border-hairline bg-surface p-4">
                <p className="text-sm text-muted">
                  {a.classes!.departments.name}, Part {a.classes!.level} ({ROLE_LABEL[a.role]})
                </p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <p className="select-all font-serif text-2xl font-semibold tracking-widest">
                    {codes.get(a.class_id as string) ?? "Not available"}
                  </p>
                  {codes.get(a.class_id as string) ? (
                    <CopyButton text={codes.get(a.class_id as string) as string} label="Copy code" />
                  ) : null}
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-medium text-accent">Regenerate this code</summary>
                  <form action={regenerateCodeAction} className="mt-3 space-y-2">
                    <input type="hidden" name="class_id" value={a.class_id as string} />
                    <p className="text-sm text-muted">
                      The old code stops working immediately. Students already in your class stay in.
                    </p>
                    <Button type="submit" variant="secondary">
                      Yes, regenerate
                    </Button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="text-lg font-semibold">Help and feedback</h2>
        <Link
          href="/rep/feedback"
          className="mt-3 flex items-center justify-between gap-3 rounded-3xl bg-surface p-4 shadow-[var(--shadow-soft)]"
        >
          <span>
            <span className="block font-medium">Report a bug, suggest a feature or leave a comment</span>
            <span className="block text-sm text-muted">It goes straight to the ClassDesk admin.</span>
          </span>
          <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-muted" />
        </Link>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Alerts</h2>
        <div className="mt-3">
          <PushSetup />
        </div>
      </section>
    </div>
  );
}
