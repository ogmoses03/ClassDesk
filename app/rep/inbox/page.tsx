import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getRepContext } from "@/lib/rep";
import type { InquiryStatus } from "@/lib/types";
import { RECIPIENT_LABEL, RECIPIENTS, TOPICS, TOPIC_LABEL, type Recipient } from "@/lib/labels";
import { formatWhen } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { CloseMenu } from "@/components/close-menu";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inbox" };

interface Row {
  id: string;
  student_name: string;
  department: string;
  level: number;
  topic: string;
  status: InquiryStatus;
  recipient: Recipient;
  last_body: string;
  last_at: string;
  unanswered: number;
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
  searchParams: Promise<{ role?: string; status?: string; topic?: string; error?: string }>;
}) {
  const { role = "", status = "pending", topic = "all", error: actionError } = await searchParams;
  const { assignments } = await getRepContext();

  // Each rep only has an inbox for the roles they actually hold.
  const myRoles = RECIPIENTS.filter((r) => assignments.some((a) => a.role === r));
  const roleKey = (myRoles as readonly string[]).includes(role) ? (role as Recipient) : myRoles[0];
  const statusKey = STATUSES.some((s) => s.key === status) ? status : "pending";
  const topicKey = (TOPICS as readonly string[]).includes(topic) ? topic : "all";

  const supabase = await createClient();
  const { data, error } = roleKey
    ? await supabase.rpc("rep_inbox", {
        p_role: roleKey,
        p_status: statusKey,
        p_topic: topicKey === "all" ? null : topicKey,
      })
    : { data: [], error: null };
  const rows = (data ?? []) as Row[];

  const hrefFor = (r: string, s: string, t: string) => {
    const params = new URLSearchParams();
    if (r !== myRoles[0]) params.set("role", r);
    if (s !== "pending") params.set("status", s);
    if (t !== "all") params.set("topic", t);
    const qs = params.toString();
    return qs ? `/rep/inbox?${qs}` : "/rep/inbox";
  };
  const here = hrefFor(roleKey ?? "", statusKey, topicKey);

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-10 items-center whitespace-nowrap rounded-full border px-4 text-sm",
      active ? "border-accent bg-accent-tint font-medium text-accent" : "border-hairline text-muted hover:bg-accent-tint",
    );

  return (
    <div>
      <h1 className="text-2xl font-semibold">Inbox</h1>

      {myRoles.length > 1 ? (
        <nav aria-label="Choose inbox" className="-mx-4 mt-4 overflow-x-auto px-4">
          <ul className="flex gap-2 pb-1">
            {myRoles.map((r) => (
              <li key={r}>
                <Link href={hrefFor(r, statusKey, topicKey)} className={chip(roleKey === r)} aria-current={roleKey === r ? "true" : undefined}>
                  {RECIPIENT_LABEL[r]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : roleKey ? (
        <p className="mt-1 text-sm text-muted">Messages sent to you as {RECIPIENT_LABEL[roleKey]}.</p>
      ) : null}

      <nav aria-label="Filter by status" className="-mx-4 mt-4 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          {STATUSES.map((s) => (
            <li key={s.key}>
              <Link
                href={hrefFor(roleKey ?? "", s.key, topicKey)}
                className={chip(statusKey === s.key)}
                aria-current={statusKey === s.key ? "true" : undefined}
              >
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
              <Link
                href={hrefFor(roleKey ?? "", statusKey, t)}
                className={chip(topicKey === t)}
                aria-current={topicKey === t ? "true" : undefined}
              >
                {t === "all" ? "All topics" : TOPIC_LABEL[t]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-5">
        {actionError ? (
          <p role="alert" className="mb-4 rounded-md border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
            {actionError}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-urgent">
            We could not load the inbox. Check your connection and refresh.
          </p>
        ) : null}

        {!error && rows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline p-8 text-center">
            <p className="font-serif text-lg font-semibold">{statusKey === "pending" ? "Nothing waiting" : "Nothing here"}</p>
            <p className="mt-1 text-muted">Messages sent to you will appear here.</p>
          </div>
        ) : null}

        {rows.length > 0 ? (
          <ul className="space-y-3">
            {rows.map((r) => (
              <li
                key={r.id}
                className="rounded-2xl border border-hairline bg-surface p-4 transition-shadow hover:shadow-[0_12px_30px_-18px_rgba(20,22,28,0.3)]"
              >
                <Link href={`/rep/inbox/${r.id}`} className="block">
                  <div className="flex items-start justify-between gap-3">
                    <p className="truncate font-serif text-lg font-semibold">{r.student_name}</p>
                    <span className="shrink-0 pt-1 text-xs text-muted">{formatWhen(r.last_at)}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs text-muted">
                      {r.department}, Part {r.level}
                    </span>
                    <span className="rounded-full bg-accent-tint px-2.5 py-0.5 text-xs font-medium text-accent">
                      {TOPIC_LABEL[r.topic] ?? r.topic}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-ink">{r.last_body}</p>
                </Link>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline pt-3">
                  {r.unanswered > 0 ? (
                    <span className="inline-flex items-center gap-2 text-sm text-muted">
                      <span
                        aria-hidden="true"
                        className="flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-accent-contrast"
                      >
                        {r.unanswered}
                      </span>
                      <span>
                        {r.unanswered === 1 ? "unanswered message" : "unanswered messages"}
                      </span>
                    </span>
                  ) : (
                    <StatusBadge status={r.status} />
                  )}
                  {r.status !== "resolved" ? <CloseMenu inquiryId={r.id} back={here} /> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
