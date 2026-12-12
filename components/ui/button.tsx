import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-5 text-base font-medium transition-[background-color,transform,box-shadow] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-accent text-accent-contrast shadow-[0_12px_24px_-12px_rgba(31,58,110,0.65)] hover:bg-accent/90",
        secondary: "border border-hairline bg-surface text-ink hover:bg-accent-tint",
        ghost: "text-ink hover:bg-accent-tint",
      },
      width: {
        auto: "",
        full: "w-full",
      },
    },
    defaultVariants: { variant: "primary", width: "auto" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, width, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, width }), className)} {...props} />;
}
