import type { Metadata } from "next";
import { FeedbackView } from "@/components/feedback-view";

export const metadata: Metadata = { title: "Help and feedback" };

export default function RepFeedbackPage() {
  return <FeedbackView />;
}
