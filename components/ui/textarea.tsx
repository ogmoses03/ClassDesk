import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-32 w-full rounded-md border border-hairline bg-surface px-3 py-2 text-[16px] text-ink placeholder:text-muted/70",
        className,
      )}
      {...props}
    />
  );
}
