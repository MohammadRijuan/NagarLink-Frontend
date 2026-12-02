"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/utils/cn";

export function JoinProviderCta({
  className,
  label = "Become a Service Provider",
}: {
  className?: string;
  label?: string;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) return null;

  const returnTo = "/#become-a-provider";
  const href = isAuthenticated
    ? pathname === "/"
      ? "#become-a-provider"
      : returnTo
    : `/register?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <Link
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-primary px-6 text-sm font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        className,
      )}
      href={href}
    >
      {label}
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
