import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/viewer";
import type { InquiryDetail, InquiryMessage } from "@/lib/types";
import { RECIPIENT_LABEL, TOPIC_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { FollowUpForm } from "./followup-form";
import { resolveInquiryAction } from "./actions";

export const metadata: Metadata = { title: "Your question" };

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
  const messages = (messageData ?? []) as InquiryMessage[];

  const repLabel = RECIPIENT_LABEL[inquiry.recipient];
  const canFollowUp = inquiry.status === "answered" && inquiry.followup_count < 1;

  return (
    <div>
      <Link href="/dashboard/ask" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} aria-hidden="true" /> Your questions
      </Link>

      <h1 className="mt-3 text-2xl font-semibold">{inquiry.subject}</h1>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <StatusBadge status={inquiry.status} />
        <span>
          To {repLabel}, {TOPIC_LABEL[inquiry.topic] ?? inquiry.topic}
        </span>
        <span>{formatWhen(inquiry.created_at)}</span>
      </p>

      {actionError ? (
        <p role="alert" className="mt-4 rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {actionError}
        </p>
      ) : null}

      <div className="mt-6 space-y-4">
        <section className="rounded-lg border border-hairline bg-surface p-4">
          <p className="text-sm font-medium text-muted">Your question</p>
          <p className="mt-1 whitespace-pre-line leading-relaxed">{inquiry.details}</p>
        </section>

        {messages.map((m) => (
          <section
            key={m.id}
            className={
              m.author_kind === "rep"
                ? "rounded-lg border border-accent/30 bg-accent-tint p-4"
                : "rounded-lg border border-hairline bg-surface p-4"
            }
          >
            <p className="text-sm font-medium text-muted">
              {m.author_kind === "rep" ? `Reply from your ${repLabel}` : "Your follow-up"}, {formatWhen(m.created_at)}
            </p>
            <p className="mt-1 whitespace-pre-line leading-relaxed">{m.body}</p>
          </section>
        ))}
      </div>

      {inquiry.status === "pending" ? (
        <p className="mt-6 text-muted">Waiting for a reply. You will get a notification when it arrives.</p>
      ) : null}

      {inquiry.status === "answered" ? (
        <div className="mt-8 space-y-6">
          {canFollowUp ? (
            <FollowUpForm inquiryId={inquiry.id} />
          ) : (
            <p className="text-muted">
              You have used your follow-up. If this solved it, mark it resolved. If not, ask a new question.
            </p>
          )}
          <form action={resolveInquiryAction}>
            <input type="hidden" name="id" value={inquiry.id} />
            <Button type="submit" variant="secondary">
              This solved it, mark as resolved
            </Button>
          </form>
        </div>
      ) : null}

      {inquiry.status === "resolved" ? (
        <div className="mt-6 space-y-2 text-muted">
          <p>This question is resolved.</p>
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
    </div>
  );
}
