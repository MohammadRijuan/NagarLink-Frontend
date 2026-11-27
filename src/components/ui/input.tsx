"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps
  extends Omit<ComponentProps<typeof BaseInput>, "className"> {
  className?: string;
}

export function Input({ className, ...props }: InputProps) {
  return (
    <BaseInput
      className={cn(
        "flex min-h-11 w-full rounded-sm border border-border bg-surface px-3 py-2 text-base text-foreground outline-none placeholder:text-foreground-secondary focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}
