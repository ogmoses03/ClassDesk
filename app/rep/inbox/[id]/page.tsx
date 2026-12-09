import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { InquiryDetail, InquiryMessage } from "@/lib/types";
import { RECIPIENT_LABEL, TOPIC_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { flagStudentAction, resolveAsRepAction } from "./actions";
import { ReplyForm } from "./reply-form";

export const metadata: Metadata = { title: "Question" };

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
  const messages = (messageData ?? []) as InquiryMessage[];

  return (
    <div>
      <Link href="/rep/inbox" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ChevronLeft size={16} aria-hidden="true" /> Inbox
      </Link>

      <h1 className="mt-3 text-2xl font-semibold">{inquiry.subject}</h1>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <StatusBadge status={inquiry.status} />
        <span>
          {inquiry.profiles?.full_name ?? "Student"}
          {inquiry.profiles ? ` (${inquiry.profiles.matric_number})` : ""}
        </span>
        {inquiry.classes ? (
          <span>
            {inquiry.classes.departments.name}, Part {inquiry.classes.level}
          </span>
        ) : null}
        <span>
          To {RECIPIENT_LABEL[inquiry.recipient]}, {TOPIC_LABEL[inquiry.topic] ?? inquiry.topic}
        </span>
        <span>{formatWhen(inquiry.created_at)}</span>
      </p>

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

      <div className="mt-6 space-y-4">
        <section className="rounded-lg border border-hairline bg-surface p-4">
          <p className="text-sm font-medium text-muted">Question</p>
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
              {m.author_kind === "rep" ? "Reply sent" : "Student follow-up"}, {formatWhen(m.created_at)}
            </p>
            <p className="mt-1 whitespace-pre-line leading-relaxed">{m.body}</p>
          </section>
        ))}
      </div>

      {inquiry.status !== "resolved" ? (
        <div className="mt-8 space-y-6">
          <ReplyForm inquiryId={inquiry.id} subject={inquiry.subject} />
          <form action={resolveAsRepAction}>
            <input type="hidden" name="id" value={inquiry.id} />
            <Button type="submit" variant="secondary">
              Mark resolved without replying
            </Button>
          </form>
        </div>
      ) : (
        <p className="mt-6 text-muted">
          This question is resolved.
          {inquiry.published_faq_id ? " Its answer was published to the FAQ." : ""}
        </p>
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
