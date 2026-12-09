import * as React from "react";
import { cn } from "@/lib/utils";

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn("h-11 w-full rounded-md border border-hairline bg-surface px-3 text-[16px] text-ink", className)}
      {...props}
    />
  );
}
