"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/utils/cn";

export function FindServiceCta({ className }: { className?: string }) {
  const { isLoading, isAuthenticated, user } = useAuth();

  if (isLoading) return null;

  if (isAuthenticated && user?.role !== "CITIZEN") return null;

  const href =
    isAuthenticated && user?.role === "CITIZEN"
      ? "/dashboard/citizen/requests/new"
      : "/login?returnTo=/dashboard/citizen/requests/new";

  return (
    <Link
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-transparent bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        className,
      )}
      href={href}
    >
      <Plus className="size-4" aria-hidden="true" />
      Find a Service
    </Link>
  );
}
