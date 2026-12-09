import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import type { InquiryDetail, InquiryMessage } from "@/lib/types";
import { RECIPIENT_LABEL, TOPIC_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { ChatHeader } from "@/components/chat-header";
import { ChatMenu, menuItemClass } from "@/components/chat-menu";
import { ChatScreen } from "@/components/chat-screen";
import { ChatThread, type ChatMessage } from "@/components/chat-thread";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { flagStudentAction, resolveAsRepAction } from "./actions";
import { ReplyForm } from "./reply-form";

export const metadata: Metadata = { title: "Conversation" };

interface Detail extends InquiryDetail {
  profiles: { full_name: string; matric_number: string } | null;
  classes: { level: number; departments: { name: string } } | null;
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
  const { profile: me } = await getViewer();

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

  const subtitle = [
    inquiry.profiles?.matric_number,
    inquiry.classes ? `${inquiry.classes.departments.name}, Part ${inquiry.classes.level}` : null,
    `${TOPIC_LABEL[inquiry.topic] ?? inquiry.topic} to ${RECIPIENT_LABEL[inquiry.recipient]}`,
    `started ${formatWhen(inquiry.created_at)}`,
  ]
    .filter(Boolean)
    .join(", ");

  const header = (
    <ChatHeader
      backHref="/rep/inbox"
      backLabel="Back to the inbox"
      name={studentName}
      subtitle={subtitle}
      actions={
        <ChatMenu>
          {inquiry.status !== "resolved" ? (
            <form action={resolveAsRepAction}>
              <input type="hidden" name="id" value={inquiry.id} />
              <button type="submit" role="menuitem" className={menuItemClass}>
                Mark resolved without replying
              </button>
            </form>
          ) : null}
          <details className="rounded-lg">
            <summary className={`${menuItemClass} cursor-pointer list-none`}>Report this student</summary>
            <form action={flagStudentAction} className="space-y-2 px-3 pb-2 pt-1">
              <input type="hidden" name="id" value={inquiry.id} />
              <input type="hidden" name="student_id" value={inquiry.student_id} />
              <p className="text-xs text-muted">
                For abusive or spam questions. The student cannot send new questions for 7 days. The Super Admin can
                review or lift it.
              </p>
              <Input name="reason" placeholder="Reason (optional)" maxLength={500} aria-label="Reason" />
              <Button type="submit" variant="secondary" className="h-9 w-full px-3 text-sm">
                Pause for 7 days
              </Button>
            </form>
          </details>
        </ChatMenu>
      }
    />
  );

  const footer =
    inquiry.status === "resolved" ? (
      <p className="text-center text-sm text-muted">
        This conversation is resolved.
        {inquiry.published_faq_id ? " Its answer was published to the FAQ." : ""}
      </p>
    ) : (
      <ReplyForm inquiryId={inquiry.id} subject={inquiry.subject} />
    );

  return (
    <ChatScreen header={header} footer={footer} scrollKey={messages.length}>
      {actionError ? (
        <p role="alert" className="mb-4 rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {actionError}
        </p>
      ) : null}
      {flagged ? (
        <p role="status" className="mb-4 rounded-md border border-hairline bg-surface px-3 py-2 text-sm">
          Done. This student cannot send new questions for 7 days.
        </p>
      ) : null}
      <ChatThread messages={messages} mineName={me?.full_name ?? "You"} otherName={studentName} />
    </ChatScreen>
  );
}
