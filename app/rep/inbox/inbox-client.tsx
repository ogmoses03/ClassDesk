"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { INBOX_PAGE, INBOX_STATUSES, type InboxPageData, type InboxRow, type InboxStatusKey } from "@/lib/inbox";
import { TOPICS, TOPIC_LABEL, type Recipient } from "@/lib/labels";
import { formatShort } from "@/lib/format";
import { CloseMenu } from "@/components/close-menu";
import { Bone } from "@/components/skeleton";
import { cn } from "@/lib/utils";

interface Bucket {
  rows: InboxRow[];
  more: boolean;
  loading: boolean;
  error: boolean;
  fresh: boolean; // false while showing a quick local filter that is still being confirmed by the server
}
type Buckets = Record<string, Bucket>;

const keyOf = (status: string, topic: string) => `${status}|${topic}`;

// Where a row sits relative to another, in the order this status is listed (pending: oldest first; others: newest first).
function comesAfter(status: string, row: InboxRow, last: InboxRow) {
  const a = `${row.created_at}|${row.id}`;
  const b = `${last.created_at}|${last.id}`;
  return status === "pending" ? a > b : a < b;
}

// New server data replaces the first page; older pages the rep already loaded are kept in place.
function mergeFirstPage(status: string, fresh: InboxRow[], old: InboxRow[]) {
  if (fresh.length === 0 || old.length <= fresh.length) return fresh;
  const last = fresh[fresh.length - 1];
  const ids = new Set(fresh.map((r) => r.id));
  return [...fresh, ...old.filter((r) => !ids.has(r.id) && comesAfter(status, r, last))];
}

function fromServer(initial: Record<InboxStatusKey, InboxPageData>, previous: Buckets): Buckets {
  const next: Buckets = {};
  for (const { key } of INBOX_STATUSES) {
    const old = previous[keyOf(key, "all")];
    const fresh = initial[key];
    const keptOlder = Boolean(old && old.rows.length > fresh.rows.length);
    next[keyOf(key, "all")] = {
      rows: old ? mergeFirstPage(key, fresh.rows, old.rows) : fresh.rows,
      more: keptOlder ? old!.more : fresh.more,
      loading: false,
      error: false,
      fresh: true,
    };
  }
  return next;
}

export function InboxClient({
  roleKey,
  roleParam,
  initial,
  initialStatus,
  initialTopic,
  renderedAt,
  loadError,
}: {
  roleKey: Recipient;
  roleParam: string | null; // only set when this rep has several inboxes and this is not the first
  initial: Record<InboxStatusKey, InboxPageData>;
  initialStatus: InboxStatusKey;
  initialTopic: string;
  renderedAt: number;
  loadError: boolean;
}) {
  const [status, setStatus] = useState<InboxStatusKey>(initialStatus);
  const [topic, setTopic] = useState<string>(initialTopic);
  const [buckets, setBuckets] = useState<Buckets>(() => fromServer(initial, {}));
  const seen = useRef(renderedAt);

  // Fresh data arrived from the server (a refresh, a live signal, closing a conversation).
  useEffect(() => {
    if (seen.current === renderedAt) return;
    seen.current = renderedAt;
    setBuckets((previous) => {
      const next = fromServer(initial, previous);
      // Topic-specific lists would be out of date now: they are fetched again when opened.
      return next;
    });
  }, [renderedAt, initial]);

  const load = useCallback(
    async (s: InboxStatusKey, t: string, after?: InboxRow) => {
      const key = keyOf(s, t);
      setBuckets((b) => ({
        ...b,
        [key]: { rows: b[key]?.rows ?? [], more: b[key]?.more ?? false, loading: true, error: false, fresh: b[key]?.fresh ?? false },
      }));
      const supabase = createClient();
      const { data, error } = await supabase.rpc("rep_inbox", {
        p_role: roleKey,
        p_status: s,
        p_topic: t === "all" ? null : t,
        p_after_at: after?.created_at ?? null,
        p_after_id: after?.id ?? null,
        p_limit: INBOX_PAGE,
      });
      setBuckets((b) => {
        const current = b[key] ?? { rows: [], more: false, loading: false, error: false, fresh: false };
        if (error) return { ...b, [key]: { ...current, loading: false, error: true } };
        const rows = (data ?? []) as InboxRow[];
        const base = after ? current.rows : [];
        const ids = new Set(base.map((r) => r.id));
        return {
          ...b,
          [key]: {
            rows: [...base, ...rows.filter((r) => !ids.has(r.id))],
            more: rows.length === INBOX_PAGE,
            loading: false,
            error: false,
            fresh: true,
          },
        };
      });
    },
    [roleKey],
  );

  // A topic that was in the address (or a refresh that dropped topic lists) needs its list fetched.
  useEffect(() => {
    const b = buckets[keyOf(status, topic)];
    if (topic !== "all" && (!b || !b.fresh) && !b?.loading && !b?.error) void load(status, topic);
  }, [status, topic, buckets, load]);

  const syncUrl = (s: InboxStatusKey, t: string) => {
    const params = new URLSearchParams(window.location.search);
    params.delete("error");
    if (s === "pending") params.delete("status");
    else params.set("status", s);
    if (t === "all") params.delete("topic");
    else params.set("topic", t);
    const qs = params.toString();
    window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname);
  };

  const chooseStatus = (s: InboxStatusKey) => {
    setStatus(s);
    syncUrl(s, topic);
  };

  const chooseTopic = (t: string) => {
    setTopic(t);
    syncUrl(status, t);
    // Show what is already loaded for this topic straight away, while the exact list is fetched.
    setBuckets((b) => {
      if (t === "all") return b;
      const next = { ...b };
      for (const { key } of INBOX_STATUSES) {
        const k = keyOf(key, t);
        if (!next[k]) {
          const local = (b[keyOf(key, "all")]?.rows ?? []).filter((r) => r.topic === t);
          next[k] = { rows: local, more: false, loading: false, error: false, fresh: false };
        }
      }
      return next;
    });
  };

  const bucket = buckets[keyOf(status, topic)];
  const rows = bucket?.rows ?? [];
  const waiting = !bucket || (bucket.loading && rows.length === 0);

  const hereParams = new URLSearchParams();
  if (roleParam) hereParams.set("role", roleParam);
  if (status !== "pending") hereParams.set("status", status);
  if (topic !== "all") hereParams.set("topic", topic);
  const hereQs = hereParams.toString();
  const here = hereQs ? `/rep/inbox?${hereQs}` : "/rep/inbox";

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors",
      active ? "border-accent bg-accent text-accent-contrast" : "border-hairline bg-surface text-muted hover:bg-accent-tint",
    );

  return (
    <>
      <nav aria-label="Filter by status" className="-mx-4 mt-3 overflow-x-auto px-4">
        <ul className="flex items-center gap-2 pb-1">
          {INBOX_STATUSES.map((s) => (
            <li key={s.key}>
              <button type="button" onClick={() => chooseStatus(s.key)} className={chip(status === s.key)} aria-pressed={status === s.key}>
                {s.label}
              </button>
            </li>
          ))}
          <li>
            <label className="relative inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-hairline bg-surface px-3 text-sm text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
              {topic === "all" ? "All topics" : TOPIC_LABEL[topic]}
              <ChevronDown size={14} aria-hidden="true" className="text-muted" />
              <select
                aria-label="Filter by topic"
                value={topic}
                onChange={(e) => chooseTopic(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer text-[16px] opacity-0"
              >
                <option value="all">All topics</option>
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {TOPIC_LABEL[t]}
                  </option>
                ))}
              </select>
            </label>
          </li>
        </ul>
      </nav>

      <div className="mt-3">
        {loadError || bucket?.error ? (
          <p role="alert" className="mb-3 text-urgent">
            We could not load the inbox. Check your connection and refresh.
          </p>
        ) : null}

        {waiting ? (
          <div role="status" aria-label="Loading" className="divide-y divide-hairline overflow-hidden rounded-md border border-hairline bg-surface">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <Bone className="h-3.5 w-2/5" />
                  <Bone className="mt-2 h-3 w-4/5" />
                </div>
                <Bone className="h-3 w-8" />
              </div>
            ))}
          </div>
        ) : null}

        {!waiting && rows.length === 0 && !bucket?.error ? (
          <div className="rounded-2xl border border-dashed border-hairline p-8 text-center">
            <p className="font-serif text-lg font-semibold">{status === "pending" ? "Nothing waiting" : "Nothing here"}</p>
            <p className="mt-1 text-muted">Messages sent to you will appear here.</p>
          </div>
        ) : null}

        {rows.length > 0 ? (
          <ul className={cn("divide-y divide-hairline rounded-md border border-hairline bg-surface", bucket && !bucket.fresh && "opacity-80")}>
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

        {bucket?.more ? (
          <button
            type="button"
            disabled={bucket.loading}
            onClick={() => void load(status, topic, rows[rows.length - 1])}
            className="mt-3 flex h-11 w-full items-center justify-center rounded-full border border-hairline bg-surface text-sm font-medium text-accent disabled:opacity-60"
          >
            {bucket.loading ? "Loading…" : status === "pending" ? "Show more" : "Show older"}
          </button>
        ) : null}
      </div>
    </>
  );
}
