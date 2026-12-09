import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { InquiryDetail, InquiryMessage } from "@/lib/types";
import { RECIPIENT_LABEL, TOPIC_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { ChatDock } from "@/components/chat-dock";
import { ChatThread, type ChatMessage } from "@/components/chat-thread";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { flagStudentAction, resolveAsRepAction } from "./actions";
import { ReplyForm } from "./reply-form";

export const metadata: Metadata = { title: "Conversation" };

interface Detail extends InquiryDetail {
  profiles: { full_name: string; matric_number: string } | null;
  classes: { level: number; departments: { name: string } } | null;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "S") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export default async function RepInquiryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; flagged?: string }>;
}) {
  const { id } = await params;
  const { error: actionError, flagged } = await searchParams;

  const supabase = await createClient();
  const { data } = await supabase
    .from("inquiries")
    .select(
      "id, student_id, recipient, topic, subject, details, status, followup_count, published_faq_id, created_at, resolved_at, profiles(full_name, matric_number), classes(level, departments(name))",
    )
    .eq("id", id)
    .maybeSingle();

  const inquiry = data as unknown as Detail | null;
  if (!inquiry) notFound();

  const { data: messageData } = await supabase
    .from("inquiry_messages")
    .select("id, author_kind, body, created_at")
    .eq("inquiry_id", id)
    .order("created_at", { ascending: true });
  const replies = (messageData ?? []) as InquiryMessage[];

  const studentName = inquiry.profiles?.full_name ?? "Student";

  // From the rep's side, the rep's own messages sit on the right.
  const messages: ChatMessage[] = [
    { id: "question", mine: false, body: inquiry.details, created_at: inquiry.created_at },
    ...replies.map((m) => ({
      id: m.id,
      mine: m.author_kind === "rep",
      body: m.body,
      created_at: m.created_at,
    })),
  ];

  return (
    <div>
      <Link href="/rep/inbox" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} aria-hidden="true" /> Inbox
      </Link>

      <div className="mt-3 flex items-center gap-3 border-b border-hairline pb-4">
        <div
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-tint font-serif text-lg font-semibold text-accent"
        >
          {initials(studentName)}
        </div>
        <div className="min-w-0">
          <h1 className="truncate font-serif text-xl font-semibold">{studentName}</h1>
          <p className="truncate text-sm text-muted">
            {inquiry.profiles ? `${inquiry.profiles.matric_number}, ` : ""}
            {inquiry.classes ? `${inquiry.classes.departments.name}, Part ${inquiry.classes.level}` : ""}
          </p>
          <p className="truncate text-sm text-muted">
            To {RECIPIENT_LABEL[inquiry.recipient]}, {TOPIC_LABEL[inquiry.topic] ?? inquiry.topic}, started{" "}
            {formatWhen(inquiry.created_at)}
          </p>
        </div>
        <div className="ml-auto shrink-0">
          <StatusBadge status={inquiry.status} />
        </div>
      </div>

      {actionError ? (
        <p role="alert" className="mt-4 rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {actionError}
        </p>
      ) : null}
      {flagged ? (
        <p role="status" className="mt-4 rounded-md border border-hairline bg-surface px-3 py-2 text-sm">
          Done. This student cannot send new questions for 7 days.
        </p>
      ) : null}

      <div className="mt-4">
        <ChatThread messages={messages} otherLabel={studentName} />
      </div>

      {inquiry.status === "resolved" ? (
        <p className="mt-8 text-center text-sm text-muted">
          This conversation is resolved.
          {inquiry.published_faq_id ? " Its answer was published to the FAQ." : ""}
        </p>
      ) : (
        <>
          <div className="mt-8 flex justify-center">
            <form action={resolveAsRepAction}>
              <input type="hidden" name="id" value={inquiry.id} />
              <Button type="submit" variant="secondary">
                Mark resolved without replying
              </Button>
            </form>
          </div>
          <ChatDock>
            <ReplyForm inquiryId={inquiry.id} subject={inquiry.subject} />
          </ChatDock>
        </>
      )}

      <details className="mt-10 rounded-lg border border-hairline p-4">
        <summary className="cursor-pointer text-sm font-medium text-muted">Report this student</summary>
        <form action={flagStudentAction} className="mt-3 space-y-3">
          <input type="hidden" name="id" value={inquiry.id} />
          <input type="hidden" name="student_id" value={inquiry.student_id} />
          <p className="text-sm text-muted">
            Use this for abusive or spam questions. The student cannot send new questions for 7 days. The Super Admin
            can review or lift it.
          </p>
          <Input name="reason" placeholder="Reason (optional)" maxLength={500} aria-label="Reason" />
          <Button type="submit" variant="secondary">
            Pause this student for 7 days
          </Button>
        </form>
      </details>
    </div>
  );
}
