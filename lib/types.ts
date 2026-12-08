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
