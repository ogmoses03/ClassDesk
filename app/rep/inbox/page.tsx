import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { InquiryStatus } from "@/lib/types";
import { RECIPIENT_LABEL, TOPICS, TOPIC_LABEL } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inbox" };

interface Row {
  id: string;
  subject: string;
  topic: string;
  status: InquiryStatus;
  recipient: "class_rep" | "faculty_rep";
  created_at: string;
  profiles: { full_name: string } | null;
  classes: { level: number; departments: { short_code: string } } | null;
}

const STATUSES = [
  { key: "pending", label: "Pending" },
  { key: "answered", label: "Answered" },
  { key: "resolved", label: "Resolved" },
  { key: "all", label: "All" },
];

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; topic?: string }>;
}) {
  const { status = "pending", topic = "all" } = await searchParams;
  const statusKey = STATUSES.some((s) => s.key === status) ? status : "pending";
  const topicKey = (TOPICS as readonly string[]).includes(topic) ? topic : "all";

  const supabase = await createClient();
  // Row-level security limits this to questions addressed to this rep.
  let query = supabase
    .from("inquiries")
    .select(
      "id, subject, topic, status, recipient, created_at, profiles(full_name), classes(level, departments(short_code))",
    )
    .order("created_at", { ascending: statusKey === "pending" })
    .limit(50);
  if (statusKey !== "all") query = query.eq("status", statusKey);
  if (topicKey !== "all") query = query.eq("topic", topicKey);

  const { data, error } = await query;
  const rows = (data ?? []) as unknown as Row[];

  const hrefFor = (s: string, t: string) => {
    const params = new URLSearchParams();
    if (s !== "pending") params.set("status", s);
    if (t !== "all") params.set("topic", t);
    const qs = params.toString();
    return qs ? `/rep/inbox?${qs}` : "/rep/inbox";
  };

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-10 items-center whitespace-nowrap rounded-full border px-4 text-sm",
      active ? "border-accent bg-accent-tint font-medium text-accent" : "border-hairline text-muted hover:bg-accent-tint",
    );

  return (
    <div>
      <h1 className="text-2xl font-semibold">Inbox</h1>

      <nav aria-label="Filter by status" className="-mx-4 mt-4 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          {STATUSES.map((s) => (
            <li key={s.key}>
              <Link href={hrefFor(s.key, topicKey)} className={chip(statusKey === s.key)} aria-current={statusKey === s.key ? "true" : undefined}>
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Filter by topic" className="-mx-4 mt-2 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          {["all", ...TOPICS].map((t) => (
            <li key={t}>
              <Link href={hrefFor(statusKey, t)} className={chip(topicKey === t)} aria-current={topicKey === t ? "true" : undefined}>
                {t === "all" ? "All topics" : TOPIC_LABEL[t]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-5">
        {error ? (
          <p role="alert" className="text-urgent">
            We could not load the inbox. Check your connection and refresh.
          </p>
        ) : null}

        {!error && rows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline p-8 text-center">
            <p className="font-serif text-lg font-semibold">
              {statusKey === "pending" ? "Nothing waiting" : "Nothing here"}
            </p>
            <p className="mt-1 text-muted">Questions from students will appear here.</p>
          </div>
        ) : null}

        {rows.length > 0 ? (
          <ul className="divide-y divide-hairline rounded-lg border border-hairline bg-surface">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/rep/inbox/${r.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-accent-tint">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{r.subject}</p>
                    <p className="mt-0.5 text-sm text-muted">
                      {r.profiles?.full_name ?? "Student"}
                      {r.classes ? `, ${r.classes.departments.short_code} Part ${r.classes.level}` : ""}, {TOPIC_LABEL[r.topic] ?? r.topic},{" "}
                      {formatWhen(r.created_at)}
                      {r.recipient === "faculty_rep" ? `, to ${RECIPIENT_LABEL.faculty_rep}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={r.status} />
                    <ChevronRight size={18} className="text-muted" aria-hidden="true" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
