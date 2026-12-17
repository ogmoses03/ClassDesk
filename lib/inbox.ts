import type { InquiryStatus } from "@/lib/types";
import type { Recipient } from "@/lib/labels";

// How many conversations the inbox loads at a time.
export const INBOX_PAGE = 30;

export interface InboxRow {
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
  created_at: string;
  // What this chat is ordered by: how long it has waited (Pending) or its latest activity (everything else).
  sort_at: string;
}

export const INBOX_STATUSES = [
  { key: "pending", label: "Pending" },
  { key: "answered", label: "Answered" },
  { key: "resolved", label: "Resolved" },
  { key: "all", label: "All" },
] as const;

export type InboxStatusKey = (typeof INBOX_STATUSES)[number]["key"];

export interface InboxPageData {
  rows: InboxRow[];
  more: boolean;
}
