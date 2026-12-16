// The shape Supabase hands us when it wants to set a login cookie.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CookieToSet = { name: string; value: string; options: any };

export type FormState = { error?: string; message?: string } | undefined;

export interface Profile {
  id: string;
  full_name: string;
  status: "active" | "alumni" | "removed";
  blocked_until: string | null;
  has_phone: boolean;
  // Registration and matric numbers saved in the required format.
  has_ids: boolean;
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
  // When busy or quiet hours end by themselves (null = until the rep changes it).
  until_at: string | null;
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
  scope_type: "class" | "faculty" | "departments" | "university";
  created_at: string;
  edited_at: string | null;
  author_id: string;
  edited_by: string | null;
  edited_by_name: string | null;
  edited_by_role: string | null;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  topic: string;
  scope_type: "class" | "faculty" | "departments" | "university";
}

export type InquiryStatus = "pending" | "answered" | "resolved";

export interface InquirySummary {
  id: string;
  subject: string;
  topic: string;
  status: InquiryStatus;
  recipient: "class_rep" | "assistant_rep" | "faculty_rep";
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
