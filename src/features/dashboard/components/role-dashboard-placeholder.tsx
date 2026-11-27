"use client";

import type { UserRole } from "@/lib/auth/roles";
import { ROLE_LABELS } from "@/lib/auth/roles";

export function RoleDashboardPlaceholder({ userRole }: { userRole: UserRole }) {
  return (
    <section
      aria-labelledby="dashboard-placeholder-heading"
      className="border border-border bg-surface p-6 sm:p-8"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
        {ROLE_LABELS[userRole]} workspace
      </p>
      <h1
        className="mt-3 font-display text-3xl tracking-tight text-foreground"
        id="dashboard-placeholder-heading"
      >
        Dashboard prepared
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-secondary">
        This role-specific workspace is ready for its future workflows. No
        staff, manager, or administrator features are enabled in this phase.
      </p>
    </section>
  );
}
