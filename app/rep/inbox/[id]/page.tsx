import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { InquiryDetail, InquiryMessage } from "@/lib/types";
import { ChatMenu, menuItemClass } from "@/components/chat-menu";
import { ChatScreen } from "@/components/chat-screen";
import { ChatThread, type ChatMessage } from "@/components/chat-thread";
import { ContactHeader, type StudentContact } from "@/components/contact-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { closeAndReturnAction, flagStudentAction } from "./actions";
import { ReplyForm } from "./reply-form";
import { cleanBanner } from "@/lib/safe";
import { RefreshIfStale } from "@/components/refresh-if-stale";

export const metadata: Metadata = { title: "Conversation" };

interface Detail extends InquiryDetail {
  profiles: { full_name: string } | null;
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

  const supabase = await createClient();
  const [inquiryResult, messageResult, contactResult] = await Promise.all([
    supabase
      .from("inquiries")
      .select(
        "id, student_id, recipient, topic, subject, details, status, followup_count, published_faq_id, created_at, resolved_at, profiles(full_name), classes(level, departments(name))",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("inquiry_messages")
      .select("id, author_kind, body, created_at")
      .eq("inquiry_id", id)
      .order("created_at", { ascending: true }),
    supabase.rpc("inquiry_student_contact", { p_inquiry_id: id }),
  ]);

  const inquiry = inquiryResult.data as unknown as Detail | null;
  if (!inquiry) notFound();

  const replies = (messageResult.data ?? []) as InquiryMessage[];
  const contact = ((contactResult.data ?? []) as StudentContact[])[0] ?? null;

  const studentName = contact?.full_name ?? inquiry.profiles?.full_name ?? "Student";
  const department = contact?.department ?? inquiry.classes?.departments.name ?? "";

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

  const header = (
    <ContactHeader
      backHref="/rep/inbox"
      backLabel="Go back"
      name={studentName}
      subtitle={department}
      contact={contact}
      actions={
        <ChatMenu>
          {inquiry.status !== "resolved" ? (
            <>
              {[
                { reason: "resolved", label: "Mark resolved" },
                { reason: "notice", label: "Answered in Notice Board" },
                { reason: "faq", label: "Answered in FAQs" },
              ].map((a) => (
                <form key={a.reason} action={closeAndReturnAction}>
                  <input type="hidden" name="id" value={inquiry.id} />
                  <input type="hidden" name="reason" value={a.reason} />
                  <button type="submit" role="menuitem" className={menuItemClass}>
                    {a.label}
                  </button>
                </form>
              ))}
            </>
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
      <div className="space-y-2">
        <p className="text-center text-xs text-muted">
          Marked resolved{inquiry.published_faq_id ? " and published to the FAQ" : ""}. Replying will reopen this chat.
        </p>
        <ReplyForm inquiryId={inquiry.id} subject={inquiry.subject} />
      </div>
    ) : (
      <ReplyForm inquiryId={inquiry.id} subject={inquiry.subject} />
    );

  return (
    <ChatScreen header={header} footer={footer} scrollKey={messages.length}>
      <RefreshIfStale renderedAt={Date.now()} />
      {actionError ? (
        <p role="alert" className="mb-4 rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {cleanBanner(actionError)}
        </p>
      ) : null}
      {flagged ? (
        <p role="status" className="mb-4 rounded-md border border-hairline bg-surface px-3 py-2 text-sm">
          Done. This student cannot send new questions for 7 days.
        </p>
      ) : null}
      <ChatThread messages={messages} />
    </ChatScreen>
  );
}
