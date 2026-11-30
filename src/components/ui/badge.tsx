import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

const badgeVariants = {
  neutral: "bg-surface-muted text-foreground-secondary",
  primary: "bg-primary-soft text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-amber/10 text-amber",
  danger: "bg-danger/10 text-danger",
} as const;

export type BadgeVariant = keyof typeof badgeVariants;

export interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize",
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  );
}
