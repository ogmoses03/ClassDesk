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
  faculty_rep: "Faculty Rep",
};

export const SCOPE_LABEL: Record<string, string | undefined> = {
  class: undefined,
  faculty: "Whole faculty",
  university: "University-wide",
};
