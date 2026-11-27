"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

const buttonVariants = {
  primary:
    "bg-primary text-white hover:bg-[#12584f] focus-visible:outline-primary",
  secondary:
    "border border-border bg-surface text-foreground hover:bg-surface-muted",
  quiet: "bg-transparent text-primary hover:bg-primary-soft",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

export interface ButtonProps
  extends Omit<ComponentProps<typeof BaseButton>, "className"> {
  className?: string;
  variant?: ButtonVariant;
}

export function Button({
  className,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
        buttonVariants[variant],
        className,
      )}
      type={type}
      {...props}
    />
  );
}
