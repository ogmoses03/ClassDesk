import type { InquiryStatus } from "@/lib/types";

export const TOPICS = ["registration", "timetable", "courses", "general"] as const;

export const TOPIC_LABEL: Record<string, string> = {
  registration: "Registration",
  timetable: "Timetable",
  courses: "Courses",
  general: "General",
};

export const STATUS_LABEL: Record<InquiryStatus, string> = {
  pending: "Pending",
  answered: "Answered",
  resolved: "Resolved",
};

export const RECIPIENT_LABEL: Record<string, string> = {
  class_rep: "Class Rep",
  assistant_rep: "Assistant Class Rep",
  faculty_rep: "Faculty Rep",
};

export const RECIPIENTS = ["class_rep", "assistant_rep", "faculty_rep"] as const;
export type Recipient = (typeof RECIPIENTS)[number];

export const SCOPE_LABEL: Record<string, string | undefined> = {
  class: undefined,
  faculty: "Whole faculty",
  departments: "For your department",
  university: "University-wide",
};

export const ANNOUNCEMENT_CATEGORIES = ["general", "registration", "timetable", "exams", "courses"] as const;

export const CATEGORY_LABEL: Record<string, string> = {
  general: "General",
  registration: "Registration",
  timetable: "Timetable",
  exams: "Exams",
  courses: "Courses",
};
