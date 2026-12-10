import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import type { InquiryDetail, InquiryMessage, RepRow } from "@/lib/types";
import { RECIPIENT_LABEL, RECIPIENTS, TOPIC_LABEL, type Recipient } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { ChatThread, type ChatMessage } from "@/components/chat-thread";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AskRoom, type RepInfo } from "./ask-room";

export const metadata: Metadata = { title: "Ask a rep" };

const OPEN_LIMIT = 3;
const HISTORY_LIMIT = 30;

type MessageRow = InquiryMessage & { inquiry_id: string };

// Several assistants share one tab. Show all their names, and the most available status.
function toRepInfo(rows: RepRow[]): RepInfo | null {
  if (rows.length === 0) return null;
  const pick = rows.find((r) => r.mode === "active") ?? rows.find((r) => r.mode === "busy") ?? rows[0];
  return { name: rows.map((r) => r.rep_name).join(", "), mode: pick.mode, autoReply: pick.auto_reply };
}

export default async function AskPage() {
  const { profile } = await getViewer();
  if (!profile) redirect("/onboarding");

  const supabase = await createClient();

  // Reps use their inbox instead, so Ask a rep is not part of their student view.
  const { count: repRoles } = await supabase
    .from("rep_assignments")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.id)
    .eq("status", "approved");
  if ((repRoles ?? 0) > 0) redirect("/dashboard");

  const [listResult, openResult, repsResult] = await Promise.all([
    supabase
      .from("inquiries")
      .select("id, student_id, subject, topic, status, recipient, details, followup_count, published_faq_id, created_at, resolved_at")
      .eq("student_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(HISTORY_LIMIT),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("student_id", profile.id)
      .in("status", ["pending", "answered"]),
    supabase.rpc("get_my_reps"),
  ]);

  // Oldest first, like any chat: the newest conversation sits just above the message box.
  const conversations = ((listResult.data ?? []) as InquiryDetail[]).slice().reverse();
  const openCount = openResult.count ?? 0;
  const allReps = (repsResult.data ?? []) as RepRow[];

  const reps: Record<Recipient, RepInfo | null> = {
    class_rep: toRepInfo(allReps.filter((r) => r.rep_role === "class_rep")),
    assistant_rep: toRepInfo(allReps.filter((r) => r.rep_role === "assistant_rep")),
    faculty_rep: toRepInfo(allReps.filter((r) => r.rep_role === "faculty_rep")),
  };

  const ids = conversations.map((c) => c.id);
  const messagesByInquiry = new Map<string, InquiryMessage[]>();
  if (ids.length > 0) {
    const { data } = await supabase
      .from("inquiry_messages")
      .select("id, inquiry_id, author_kind, body, created_at")
      .in("inquiry_id", ids)
      .order("created_at", { ascending: true });
    for (const m of (data ?? []) as MessageRow[]) {
      const list = messagesByInquiry.get(m.inquiry_id) ?? [];
      list.push(m);
      messagesByInquiry.set(m.inquiry_id, list);
    }
  }

  const blockedUntil =
    profile.blocked_until && new Date(profile.blocked_until) > new Date() ? profile.blocked_until : null;

  let blockedMessage: string | null = null;
  if (profile.status === "alumni") blockedMessage = "Alumni accounts can read updates and FAQs but cannot send new questions.";
  else if (blockedUntil) blockedMessage = `New questions are paused until ${formatWhen(blockedUntil)}.`;
  else if (!reps.class_rep && !reps.assistant_rep && !reps.faculty_rep)
    blockedMessage = "No verified rep is available yet. Check the FAQs for now.";
  else if (openCount >= OPEN_LIMIT)
    blockedMessage = `You have ${OPEN_LIMIT} open conversations. Wait for a reply, or mark one resolved, before starting another.`;

  // Each rep's conversations are kept apart, so switching the toggle only shows that rep's chat.
  const history = {} as Record<Recipient, React.ReactNode>;
  const historyCounts = {} as Record<Recipient, number>;

  for (const role of RECIPIENTS) {
    const mine = conversations.filter((c) => c.recipient === role);
    historyCounts[role] = mine.length;

    history[role] =
      mine.length === 0 ? (
        <div className="rounded-lg border border-dashed border-hairline p-8 text-center">
          <p className="font-serif text-lg font-semibold">Start a conversation</p>
          <p className="mt-1 text-muted">
            {reps[role]
              ? `Search the FAQs first, since your answer may already be there. If not, write your question to your ${RECIPIENT_LABEL[role]} below.`
              : `There is no verified ${RECIPIENT_LABEL[role]} yet.`}
          </p>
          <Link href="/dashboard/faqs" className={cn(buttonVariants({ variant: "secondary" }), "mt-4")}>
            Open FAQs
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {mine.map((c) => {
            const replies = messagesByInquiry.get(c.id) ?? [];
            const messages: ChatMessage[] = [
              { id: "question", mine: true, body: c.details, created_at: c.created_at },
              ...replies.map((m) => ({
                id: m.id,
                mine: m.author_kind === "student",
                body: m.body,
                created_at: m.created_at,
              })),
            ];

            return (
              <section key={c.id} aria-label={`Conversation about ${TOPIC_LABEL[c.topic] ?? c.topic}`} className="space-y-3">
                <div className="flex justify-center">
                  <Link
                    href={`/dashboard/ask/${c.id}`}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-hairline px-3 text-xs text-muted hover:bg-accent-tint"
                  >
                    {TOPIC_LABEL[c.topic] ?? c.topic}
                    <ChevronRight size={12} aria-hidden="true" />
                  </Link>
                </div>

                <ChatThread messages={messages} />

                {c.status === "pending" ? <p className="text-center text-xs text-muted">Waiting for a reply.</p> : null}

                {c.status === "answered" ? (
                  <div className="flex justify-center">
                    <Link
                      href={`/dashboard/ask/${c.id}`}
                      className={cn(buttonVariants({ variant: "secondary" }), "h-9 px-4 text-sm")}
                    >
                      Reply or mark resolved
                    </Link>
                  </div>
                ) : null}

                {c.status === "resolved" ? (
                  <p className="text-center text-xs text-muted">
                    This conversation is resolved.
                    {c.published_faq_id ? (
                      <>
                        {" "}
                        The answer was published to the{" "}
                        <Link href="/dashboard/faqs" className="font-medium text-accent underline underline-offset-4">
                          FAQs
                        </Link>
                        .
                      </>
                    ) : null}
                  </p>
                ) : null}
              </section>
            );
          })}
        </div>
      );
  }

  return (
    <AskRoom
      reps={reps}
      history={history}
      historyCounts={historyCounts}
      blockedMessage={blockedMessage}
      openCount={openCount}
      openLimit={OPEN_LIMIT}
    />
  );
}
