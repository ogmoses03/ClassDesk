import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import { getShell } from "@/lib/shell";
import type { InquiryDetail, InquiryMessage } from "@/lib/types";
import { RECIPIENT_LABEL, TOPIC_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { ChatComposer } from "@/components/chat-composer";
import { ChatHeader } from "@/components/chat-header";
import { ChatMenu, menuItemClass } from "@/components/chat-menu";
import { ChatScreen } from "@/components/chat-screen";
import { ChatThread, type ChatMessage } from "@/components/chat-thread";
import { Button } from "@/components/ui/button";
import { followUpAction, resolveInquiryAction } from "./actions";
import { cleanBanner } from "@/lib/safe";
import { RefreshIfStale } from "@/components/refresh-if-stale";

export const metadata: Metadata = { title: "Conversation" };

export default async function InquiryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error: actionError } = await searchParams;
  const { profile } = await getViewer();
  const { reps } = await getShell();

  // The question and its messages are fetched together (row-level security keeps both private to you).
  const supabase = await createClient();
  const [inquiryResult, messageResult] = await Promise.all([
    supabase
      .from("inquiries")
      .select("id, student_id, recipient, topic, subject, details, status, followup_count, published_faq_id, created_at, resolved_at")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("inquiry_messages")
      .select("id, author_kind, body, created_at")
      .eq("inquiry_id", id)
      .order("created_at", { ascending: true }),
  ]);

  const inquiry = inquiryResult.data as InquiryDetail | null;
  if (!inquiry || inquiry.student_id !== profile?.id) notFound();
  const replies = (messageResult.data ?? []) as InquiryMessage[];

  const repLabel = RECIPIENT_LABEL[inquiry.recipient];
  const wanted = inquiry.recipient === "faculty_rep" ? "faculty_rep" : "class_rep";
  const repName = (reps.find((r) => r.rep_role === wanted) ?? reps.find((r) => r.rep_role === "assistant_rep"))?.rep_name ?? repLabel;
  const canFollowUp = inquiry.status === "answered" && inquiry.followup_count < 1;

  const messages: ChatMessage[] = [
    { id: "question", mine: true, body: inquiry.details, created_at: inquiry.created_at },
    ...replies.map((m) => ({
      id: m.id,
      mine: m.author_kind === "student",
      body: m.body,
      created_at: m.created_at,
    })),
  ];

  const header = (
    <ChatHeader
      backHref="/dashboard/ask"
      backLabel="Back to your conversations"
      name={repName}
      tag={repLabel}
      subtitle={`${TOPIC_LABEL[inquiry.topic] ?? inquiry.topic}, started ${formatWhen(inquiry.created_at)}`}
      actions={
        <ChatMenu>
          {inquiry.status === "answered" ? (
            <form action={resolveInquiryAction}>
              <input type="hidden" name="id" value={inquiry.id} />
              <button type="submit" role="menuitem" className={menuItemClass}>
                Mark as resolved
              </button>
            </form>
          ) : null}
          <Link href="/dashboard/faqs" className={menuItemClass} role="menuitem">
            Open FAQs (Frequently Asked Questions)
          </Link>
        </ChatMenu>
      }
    />
  );

  let footer: React.ReactNode;
  if (inquiry.status === "pending") {
    footer = <p className="text-center text-sm text-muted">Waiting for a reply. You will get a notification when it arrives.</p>;
  } else if (inquiry.status === "resolved") {
    footer = (
      <div className="space-y-1 text-center text-sm text-muted">
        <p>This conversation is resolved.</p>
        {inquiry.published_faq_id ? (
          <p>
            Your rep published the answer as an FAQ, so it now helps the whole class.{" "}
            <Link href="/dashboard/faqs" className="font-medium text-accent underline underline-offset-4">
              See the FAQs
            </Link>
          </p>
        ) : null}
      </div>
    );
  } else {
    footer = (
      <div className="space-y-3">
        {canFollowUp ? (
          <>
            <p className="text-sm text-muted">You can send one follow-up, so make it count.</p>
            <ChatComposer action={followUpAction} inquiryId={inquiry.id} placeholder="Write your follow-up..." />
          </>
        ) : (
          <p className="text-center text-sm text-muted">
            You have used your follow-up. If this did not solve it, ask a new question.
          </p>
        )}
        <form action={resolveInquiryAction} className="flex justify-center">
          <input type="hidden" name="id" value={inquiry.id} />
          <Button type="submit" variant="secondary" className="h-9 px-4 text-sm">
            This solved it, mark as resolved
          </Button>
        </form>
      </div>
    );
  }

  return (
    <ChatScreen header={header} footer={footer} scrollKey={messages.length}>
      <RefreshIfStale renderedAt={Date.now()} />
      {actionError ? (
        <p role="alert" className="mb-4 rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {cleanBanner(actionError)}
        </p>
      ) : null}
      <ChatThread messages={messages} />
    </ChatScreen>
  );
}
