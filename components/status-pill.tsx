import { cn } from "@/lib/utils";

export type RepMode = "active" | "busy" | "quiet";

const LABEL: Record<RepMode, string> = {
  active: "Active",
  busy: "In class",
  quiet: "Quiet hours",
};

const TONE: Record<RepMode, string> = {
  active: "border-resolved/30 bg-resolved/10 text-resolved",
  busy: "border-accent/30 bg-accent-tint text-accent",
  quiet: "border-hairline bg-paper text-muted",
};

export const MODE_DOT: Record<RepMode, string> = {
  active: "bg-resolved",
  busy: "bg-accent",
  quiet: "bg-muted/50",
};

// A small, calm status label with a dot: green when available, blue when in class, grey on quiet hours.
export function StatusPill({ mode, className }: { mode: RepMode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium",
        TONE[mode],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {LABEL[mode]}
    </span>
  );
}
