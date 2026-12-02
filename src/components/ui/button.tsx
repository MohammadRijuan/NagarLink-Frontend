import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md border font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        {
          "border-transparent bg-primary text-primary-foreground hover:bg-primary-hover":
            variant === "primary",
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/90":
            variant === "secondary",
          "border-border bg-surface text-foreground hover:bg-muted":
            variant === "outline",
          "border-transparent bg-transparent text-foreground hover:bg-muted":
            variant === "ghost",
          "border-transparent bg-destructive text-white hover:bg-destructive/90":
            variant === "destructive",
          "h-8 px-3 text-sm": size === "sm",
          "h-10 px-4 text-sm": size === "md",
          "h-12 px-5 text-base": size === "lg",
          "size-10 p-0": size === "icon",
        },
        className,
      )}
      {...props}
    />
  );
}
