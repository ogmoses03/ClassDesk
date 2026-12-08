import type { InquiryStatus } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";

const styles: Record<InquiryStatus, string> = {
  pending: "border-hairline text-muted",
  answered: "border-accent/40 bg-accent-tint text-accent",
  resolved: "border-resolved/40 bg-resolved/10 text-resolved",
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-medium",
        styles[status],
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
