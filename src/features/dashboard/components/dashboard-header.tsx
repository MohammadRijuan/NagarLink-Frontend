"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";

export function DashboardHeader() {
  return (
    <header className="flex min-h-16 items-center gap-4 border-b border-border bg-surface px-4 sm:px-6">
      <SidebarTrigger />
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          NagarLink workspace
        </p>
        <p className="mt-1 text-sm text-foreground-secondary">
          Public services, within reach.
        </p>
      </div>
    </header>
  );
}
