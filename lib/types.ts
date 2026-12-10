// The shape Supabase hands us when it wants to set a login cookie.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CookieToSet = { name: string; value: string; options: any };

export type FormState = { error?: string; message?: string } | undefined;

export interface Profile {
  id: string;
  full_name: string;
  matric_number: string;
  status: "active" | "alumni" | "removed";
  blocked_until: string | null;
  has_phone: boolean;
  classes: {
    level: number;
    departments: {
      name: string;
      short_code: string;
      faculties: { name: string };
    };
  };
}

export interface RepRow {
  rep_user_id: string;
  rep_name: string;
  rep_role: "class_rep" | "assistant_rep" | "faculty_rep";
  scope_type: "class" | "faculty";
  mode: "active" | "busy" | "quiet";
  auto_reply: string | null;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: string;
  is_urgent: boolean;
  is_pinned: boolean;
  author_name: string;
  author_role: string;
  scope_type: "class" | "faculty" | "university";
  created_at: string;
  edited_at: string | null;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  topic: string;
  scope_type: "class" | "faculty" | "university";
}

export type InquiryStatus = "pending" | "answered" | "resolved";

export interface InquirySummary {
  id: string;
  subject: string;
  topic: string;
  status: InquiryStatus;
  recipient: "class_rep" | "faculty_rep";
  created_at: string;
}

export interface InquiryDetail extends InquirySummary {
  student_id: string;
  details: string;
  followup_count: number;
  published_faq_id: string | null;
  resolved_at: string | null;
}

export interface InquiryMessage {
  id: string;
  author_kind: "student" | "rep";
  body: string;
  created_at: string;
}
