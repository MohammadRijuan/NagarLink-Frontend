"use client";

import Link from "next/link";
import { StatusBarChart } from "@/components/ui/status-bar-chart";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ManagedInvitationsList } from "@/features/invitations/components/managed-invitations-list";
import { useManagerWorkRequests } from "@/features/work-requests/hooks/use-work-requests";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  REQUESTED: "Requested",
  CITIZEN_ACCEPTED: "Accepted",
  ADVANCE_PAID: "In progress",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
  CITIZEN_DECLINED: "Declined",
};

export function ManagerDashboard() {
  const userQuery = useCurrentUser();
  const requestsQuery = useManagerWorkRequests(1, 100);

  const chartData = Object.entries(STATUS_LABELS).map(([status, label]) => ({
    label,
    count:
      requestsQuery.data?.data.filter((request) => request.status === status)
        .length ?? 0,
  }));

  return (
    <div className="space-y-8">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Manager dashboard
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Welcome{userQuery.data?.name ? `, ${userQuery.data.name}` : ""}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-secondary">
          Review incoming service requests and manage staff invitations.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="border border-border bg-surface p-5 sm:p-6">
          <p className="text-sm font-medium text-foreground-secondary">
            Total requests
          </p>
          <p className="mt-3 font-display text-4xl text-foreground">
            {requestsQuery.data?.meta.total ?? "…"}
          </p>
          <Link
            className="mt-3 inline-flex font-semibold text-primary underline-offset-4 hover:underline"
            href="/manager/requests"
          >
            View all requests
          </Link>
        </article>
        <article className="border border-border bg-surface p-5 sm:p-6">
          <p className="text-sm font-medium text-foreground-secondary">
            Assignment reviews
          </p>
          <p className="mt-2 text-sm text-foreground-secondary">
            Approve staff work once it has been submitted for review.
          </p>
          <Link
            className="mt-3 inline-flex font-semibold text-primary underline-offset-4 hover:underline"
            href="/manager/assignments"
          >
            View assignments
          </Link>
        </article>
      </section>

      <section className="border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-2xl tracking-tight text-foreground">
          Requests by status
        </h2>
        <div className="mt-4">
          <StatusBarChart data={chartData} />
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl tracking-tight text-foreground">
          Recent invitations
        </h2>
        <div className="mt-4">
          <ManagedInvitationsList />
        </div>
      </section>
    </div>
  );
}
