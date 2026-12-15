import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getRepContext } from "@/lib/rep";
import type { InquiryStatus } from "@/lib/types";
import { RECIPIENT_LABEL, RECIPIENTS, TOPICS, TOPIC_LABEL, type Recipient } from "@/lib/labels";
import { formatShort } from "@/lib/format";
import { CloseMenu } from "@/components/close-menu";
import { TopicFilter } from "@/components/topic-filter";
import { cn } from "@/lib/utils";
import { cleanBanner } from "@/lib/safe";
import { RefreshIfStale } from "@/components/refresh-if-stale";

export const metadata: Metadata = { title: "Inbox" };

interface Row {
  id: string;
  student_name: string;
  dept_code: string;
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

  const topicOptions = ["all", ...TOPICS].map((t) => ({
    value: t,
    label: t === "all" ? "All topics" : TOPIC_LABEL[t],
    href: hrefFor(roleKey ?? "", statusKey, t),
  }));

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors",
      active
        ? "border-accent bg-accent text-accent-contrast"
        : "border-hairline bg-surface text-muted hover:bg-accent-tint",
    );

  return (
    <div>
      <RefreshIfStale renderedAt={Date.now()} />
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold">Inbox</h1>
        {roleKey && myRoles.length === 1 ? (
          <p className="truncate text-sm text-muted">As {RECIPIENT_LABEL[roleKey]}</p>
        ) : null}
      </div>

      {myRoles.length > 1 ? (
        <nav aria-label="Choose inbox" className="-mx-4 mt-3 overflow-x-auto px-4">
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
      ) : null}

      <nav aria-label="Filter by status" className="-mx-4 mt-3 overflow-x-auto px-4">
        <ul className="flex items-center gap-2 pb-1">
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
          <li>
            <TopicFilter current={topicKey} options={topicOptions} />
          </li>
        </ul>
      </nav>

      <div className="mt-3">
        {actionError ? (
          <p role="alert" className="mb-3 rounded-xl border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
            {cleanBanner(actionError)}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-urgent">
            We could not load the inbox. Check your connection and refresh.
          </p>
        ) : null}

        {!error && rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-hairline p-8 text-center">
            <p className="font-serif text-lg font-semibold">{statusKey === "pending" ? "Nothing waiting" : "Nothing here"}</p>
            <p className="mt-1 text-muted">Messages sent to you will appear here.</p>
          </div>
        ) : null}

        {rows.length > 0 ? (
          <ul className="divide-y divide-hairline rounded-md border border-hairline bg-surface">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center gap-2 py-2 pl-4 pr-2.5">
                <Link href={`/rep/inbox/${r.id}`} className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="flex min-w-0 items-baseline gap-1.5">
                      <span className="truncate text-sm text-muted">{r.student_name}</span>
                      <span className="shrink-0 text-xs text-muted/80">
                        {r.dept_code} {r.level}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">{formatShort(r.last_at)}</span>
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-ink">{r.last_body}</span>
                    {r.unanswered > 0 ? (
                      <span
                        aria-label={`${r.unanswered} unanswered ${r.unanswered === 1 ? "message" : "messages"}`}
                        className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-accent-contrast"
                      >
                        {r.unanswered}
                      </span>
                    ) : (
                      <span className="shrink-0 text-xs text-muted">{r.status === "resolved" ? "Resolved" : "Answered"}</span>
                    )}
                  </span>
                </Link>
                {r.status !== "resolved" ? <CloseMenu inquiryId={r.id} back={here} /> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
