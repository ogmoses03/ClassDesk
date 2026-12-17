import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getRepContext } from "@/lib/rep";
import { INBOX_PAGE, INBOX_STATUSES, type InboxPageData, type InboxRow, type InboxStatusKey } from "@/lib/inbox";
import { RECIPIENT_LABEL, RECIPIENTS, TOPICS, type Recipient } from "@/lib/labels";
import { InboxClient } from "./inbox-client";
import { cn } from "@/lib/utils";
import { cleanBanner } from "@/lib/safe";
import { RefreshIfStale } from "@/components/refresh-if-stale";

export const metadata: Metadata = { title: "Inbox" };

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; status?: string; topic?: string; error?: string }>;
}) {
  const renderedAt = Date.now();
  const { role = "", status = "pending", topic = "all", error: actionError } = await searchParams;
  const { assignments } = await getRepContext();

  // Each rep only has an inbox for the roles they actually hold.
  const myRoles = RECIPIENTS.filter((r) => assignments.some((a) => a.role === r));
  const roleKey = (myRoles as readonly string[]).includes(role) ? (role as Recipient) : myRoles[0];
  const statusKey = (INBOX_STATUSES.some((s) => s.key === status) ? status : "pending") as InboxStatusKey;
  const topicKey = (TOPICS as readonly string[]).includes(topic) ? topic : "all";

  // Every tab's first page is fetched together (in parallel), so switching tabs afterwards needs no waiting at all.
  const supabase = await createClient();
  const initial = {
    pending: { rows: [], more: false },
    answered: { rows: [], more: false },
    resolved: { rows: [], more: false },
    all: { rows: [], more: false },
  } as Record<InboxStatusKey, InboxPageData>;
  const results = roleKey
    ? await Promise.all(
        INBOX_STATUSES.map(({ key }) =>
          supabase.rpc("rep_inbox", { p_role: roleKey, p_status: key, p_topic: null, p_limit: INBOX_PAGE }),
        ),
      )
    : [];
  const loadError = results.some((result) => result.error);
  results.forEach((result, index) => {
    const rows = (result.data ?? []) as InboxRow[];
    initial[INBOX_STATUSES[index].key] = { rows, more: rows.length === INBOX_PAGE };
  });

  // Only the "choose inbox" chips still use links (switching between your roles is rare).
  const hrefFor = (r: string) => {
    const params = new URLSearchParams();
    if (r !== myRoles[0]) params.set("role", r);
    if (statusKey !== "pending") params.set("status", statusKey);
    if (topicKey !== "all") params.set("topic", topicKey);
    const qs = params.toString();
    return qs ? `/rep/inbox?${qs}` : "/rep/inbox";
  };

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors",
      active
        ? "border-accent bg-accent text-accent-contrast"
        : "border-hairline bg-surface text-muted hover:bg-accent-tint",
    );

  return (
    <div>
      <RefreshIfStale renderedAt={renderedAt} />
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
                <Link href={hrefFor(r)} className={chip(roleKey === r)} aria-current={roleKey === r ? "true" : undefined}>
                  {RECIPIENT_LABEL[r]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {actionError ? (
        <p role="alert" className="mt-3 rounded-xl border border-urgent/40 bg-urgent/5 px-3 py-2 text-sm text-urgent">
          {cleanBanner(actionError)}
        </p>
      ) : null}

      {roleKey ? (
        <InboxClient
          key={roleKey}
          roleKey={roleKey}
          roleParam={roleKey !== myRoles[0] ? roleKey : null}
          initial={initial}
          initialStatus={statusKey}
          initialTopic={topicKey}
          renderedAt={renderedAt}
          loadError={loadError}
        />
      ) : (
        <div className="mt-3 rounded-2xl border border-dashed border-hairline p-8 text-center">
          <p className="font-serif text-lg font-semibold">Nothing here</p>
          <p className="mt-1 text-muted">Messages sent to you will appear here.</p>
        </div>
      )}
    </div>
  );
}
