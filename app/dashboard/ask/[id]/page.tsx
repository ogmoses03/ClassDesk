import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import type { InquiryDetail, InquiryMessage } from "@/lib/types";
import { RECIPIENT_LABEL, TOPIC_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { ChatComposer } from "@/components/chat-composer";
import { ChatDock } from "@/components/chat-dock";
import { ChatThread, type ChatMessage } from "@/components/chat-thread";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { followUpAction, resolveInquiryAction } from "./actions";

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

  const supabase = await createClient();
  const { data } = await supabase
    .from("inquiries")
    .select("id, student_id, recipient, topic, subject, details, status, followup_count, published_faq_id, created_at, resolved_at")
    .eq("id", id)
    .maybeSingle();

  const inquiry = data as InquiryDetail | null;
  if (!inquiry || inquiry.student_id !== profile?.id) notFound();

  const { data: messageData } = await supabase
    .from("inquiry_messages")
    .select("id, author_kind, body, created_at")
    .eq("inquiry_id", id)
    .order("created_at", { ascending: true });
  const replies = (messageData ?? []) as InquiryMessage[];

  const repLabel = RECIPIENT_LABEL[inquiry.recipient];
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

  return (
    <div>
      <Link href="/dashboard/ask" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} aria-hidden="true" /> Your conversations
      </Link>

      <div className="mt-3 flex items-center gap-3 border-b border-hairline pb-4">
        <div
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent font-serif text-lg font-semibold text-accent-contrast"
        >
          {inquiry.recipient === "faculty_rep" ? "FR" : "CR"}
        </div>
        <div className="min-w-0">
          <h1 className="font-serif text-xl font-semibold">{repLabel}</h1>
          <p className="truncate text-sm text-muted">
            {TOPIC_LABEL[inquiry.topic] ?? inquiry.topic}, started {formatWhen(inquiry.created_at)}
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

      <div className="mt-4">
        <ChatThread messages={messages} otherLabel={repLabel} />
      </div>

      {inquiry.status === "pending" ? (
        <p className="mt-8 text-center text-sm text-muted">
          Waiting for a reply. You will get a notification when it arrives.
        </p>
      ) : null}

      {inquiry.status === "resolved" ? (
        <div className="mt-8 space-y-1 text-center text-sm text-muted">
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
      ) : null}

      {inquiry.status === "answered" ? (
        <>
          <div className="mt-8 flex justify-center">
            <form action={resolveInquiryAction}>
              <input type="hidden" name="id" value={inquiry.id} />
              <Button type="submit" variant="secondary">
                This solved it, mark as resolved
              </Button>
            </form>
          </div>

          <ChatDock>
            {canFollowUp ? (
              <div className="space-y-2">
                <p className="text-sm text-muted">You can send one follow-up, so make it count.</p>
                <ChatComposer action={followUpAction} inquiryId={inquiry.id} placeholder="Write your follow-up" />
              </div>
            ) : (
              <p className="text-center text-sm text-muted">
                You have used your follow-up. If this did not solve it, ask a new question.
              </p>
            )}
          </ChatDock>
        </>
      ) : null}
    </div>
  );
}
