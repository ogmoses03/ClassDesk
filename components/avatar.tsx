import { cn } from "@/lib/utils";

export function initialsOf(name: string, fallback = "R") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? fallback) + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

// A round badge with someone's initials. No photos are needed, which keeps pages light.
export function Avatar({
  name,
  tone = "tint",
  className,
}: {
  name: string;
  tone?: "solid" | "tint";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-serif font-semibold",
        tone === "solid" ? "bg-accent text-accent-contrast" : "bg-accent-tint text-accent",
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
