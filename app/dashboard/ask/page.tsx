import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import type { InquirySummary, RepRow } from "@/lib/types";
import { RECIPIENT_LABEL, TOPIC_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { AskForm } from "./ask-form";

export const metadata: Metadata = { title: "Ask a rep" };

const OPEN_LIMIT = 3;

export default async function AskPage() {
  const { profile } = await getViewer();
  if (!profile) redirect("/onboarding");

  const supabase = await createClient();
  const [listResult, openResult, repsResult] = await Promise.all([
    supabase
      .from("inquiries")
      .select("id, subject, topic, status, recipient, created_at")
      .eq("student_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("student_id", profile.id)
      .in("status", ["pending", "answered"]),
    supabase.rpc("get_my_reps"),
  ]);

  const inquiries = (listResult.data ?? []) as InquirySummary[];
  const openCount = openResult.count ?? 0;
  const reps = (repsResult.data ?? []) as RepRow[];
  const classRep = reps.find((r) => r.rep_role === "class_rep");

  const blockedUntil =
    profile.blocked_until && new Date(profile.blocked_until) > new Date() ? profile.blocked_until : null;

  let blockedMessage: string | null = null;
  if (profile.status === "alumni") blockedMessage = "Alumni accounts can read updates and FAQs but cannot send new questions.";
  else if (blockedUntil) blockedMessage = `New questions are paused until ${formatWhen(blockedUntil)}.`;
  else if (openCount >= OPEN_LIMIT)
    blockedMessage = `You have ${OPEN_LIMIT} open questions. Wait for a reply, or mark one resolved, before asking another.`;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Ask a rep</h1>
      <p className="mt-1 text-muted">
        One clear question gets one clear answer. Search the FAQs first, since your answer may already be there.
      </p>

      {classRep && classRep.mode === "quiet" ? (
        <div className="mt-5 rounded-lg border border-hairline bg-surface p-4">
          <p className="font-medium">Your class rep is on quiet hours</p>
          <p className="mt-1 text-muted">
            {classRep.auto_reply ?? "You can still send your question. It will be answered when they are back."}
          </p>
        </div>
      ) : null}
      {classRep && classRep.mode === "busy" ? (
        <div className="mt-5 rounded-lg border border-hairline bg-surface p-4">
          <p className="font-medium">Your class rep is in class</p>
          <p className="mt-1 text-muted">You can still send your question. Replies may take a little longer.</p>
        </div>
      ) : null}

      <div className="mt-6">
        {blockedMessage ? (
          <p role="status" className="rounded-lg border border-hairline bg-surface p-4">
            {blockedMessage}
          </p>
        ) : (
          <AskForm />
        )}
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Your conversations</h2>
        <p className="mt-1 text-sm text-muted">
          {openCount} of {OPEN_LIMIT} open
        </p>

        {inquiries.length === 0 ? (
          <p className="mt-3 text-muted">You have not asked anything yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-hairline rounded-lg border border-hairline bg-surface">
            {inquiries.map((i) => (
              <li key={i.id}>
                <Link
                  href={`/dashboard/ask/${i.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-accent-tint"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{i.subject}</p>
                    <p className="mt-0.5 text-sm text-muted">
                      {RECIPIENT_LABEL[i.recipient]}, {TOPIC_LABEL[i.topic] ?? i.topic}, {formatWhen(i.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={i.status} />
                    <ChevronRight size={18} className="text-muted" aria-hidden="true" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
