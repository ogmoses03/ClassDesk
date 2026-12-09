import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-md border border-hairline bg-surface px-3 text-[16px] text-ink placeholder:text-muted/70",
        className,
      )}
      {...props}
    />
  );
}
