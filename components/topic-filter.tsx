"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";

export interface TopicOption {
  value: string;
  label: string;
  href: string;
}

// A small pill that works as a drop-down, so the topic filter takes up one chip instead of a whole row.
export function TopicFilter({ current, options }: { current: string; options: TopicOption[] }) {
  const router = useRouter();
  const selected = options.find((o) => o.value === current) ?? options[0];

  return (
    <label className="relative inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-hairline bg-surface px-3 text-sm text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
      {selected.label}
      <ChevronDown size={14} aria-hidden="true" className="text-muted" />
      <select
        aria-label="Filter by topic"
        value={current}
        onChange={(e) => {
          const target = options.find((o) => o.value === e.target.value);
          if (target) router.push(target.href);
        }}
        className="absolute inset-0 h-full w-full cursor-pointer text-[16px] opacity-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
