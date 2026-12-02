import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { EmptyState } from "@/components/shared/empty-state";
import {
  getDashboardNavigation,
  getDashboardRoleConfig,
} from "@/routes/dashboard";
import type { UserRole } from "@/types/role";

export function DashboardOverview({ userRole }: { userRole: UserRole }) {
  const config = getDashboardRoleConfig(userRole);

  return (
    <DashboardShell
      title={config.dashboardTitle}
      roleLabel={config.roleLabel}
      navigation={getDashboardNavigation(userRole)}
    >
      <div className="mx-auto max-w-6xl">
        <section className="rounded-2xl border border-border bg-surface p-5 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            {config.roleLabel} workspace
          </p>
          <h1 className="mt-3 max-w-3xl font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {config.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {config.introduction}
          </p>
          <Link
            className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            href={config.publicLinkHref}
          >
            {config.publicLinkLabel}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        <section className="mt-8" aria-labelledby="dashboard-activity-heading">
          <div className="border-b border-border pb-3">
            <h2
              id="dashboard-activity-heading"
              className="font-heading text-lg font-semibold text-foreground"
            >
              {config.activityTitle}
            </h2>
          </div>
          <div className="mt-4 rounded-2xl border border-border bg-surface">
            <EmptyState
              title="No dashboard summary is available"
              description="The documented API does not provide role-specific dashboard summaries. No statistics or sample records are shown here."
            />
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
