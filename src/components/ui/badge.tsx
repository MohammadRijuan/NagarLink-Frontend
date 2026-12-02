import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Badge({
  className,
  variant = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  variant?: "neutral" | "success" | "warning" | "destructive" | "accent";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        {
          "border-border bg-muted text-muted-foreground": variant === "neutral",
          "border-success/20 bg-success/10 text-success": variant === "success",
          "border-warning/20 bg-warning/10 text-warning": variant === "warning",
          "border-destructive/20 bg-destructive/10 text-destructive":
            variant === "destructive",
          "border-accent/20 bg-accent/10 text-accent": variant === "accent",
        },
        className,
      )}
      {...props}
    />
  );
}
