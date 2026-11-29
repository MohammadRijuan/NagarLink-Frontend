"use client";

import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  WorkRequestList,
  WorkRequestStatus,
} from "@/features/work-requests/components/work-request-list";
import { useCitizenWorkRequests } from "@/features/work-requests/hooks/use-work-requests";

const RECENT_REQUEST_LIMIT = 5;

export function CitizenDashboard() {
  const userQuery = useCurrentUser();
  const requestQuery = useCitizenWorkRequests(1, RECENT_REQUEST_LIMIT);
  const latestRequest = requestQuery.data?.data[0];

  return (
    <div className="space-y-8">
      <section aria-labelledby="dashboard-heading">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Citizen dashboard
        </p>
        <h1
          className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl"
          id="dashboard-heading"
        >
          Welcome{userQuery.data?.name ? `, ${userQuery.data.name}` : ""}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-secondary">
          Keep track of your service requests and their latest updates.
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#12584f]"
          href="/citizen/requests/new"
        >
          Submit a new request
        </Link>
      </section>

      <section
        aria-label="Request overview"
        className="grid gap-4 sm:grid-cols-2"
      >
        <article className="border border-border bg-surface p-5 sm:p-6">
          <p className="text-sm font-medium text-foreground-secondary">
            Total requests
          </p>
          <p
            aria-live="polite"
            className="mt-3 font-display text-4xl text-foreground"
          >
            {requestQuery.isPending
              ? "…"
              : requestQuery.isError
                ? "—"
                : requestQuery.data.meta.total.toLocaleString("en")}
          </p>
          <p className="mt-2 text-sm text-foreground-secondary">
            All requests submitted from your account
          </p>
        </article>

        <article className="border border-border bg-surface p-5 sm:p-6">
          <p className="text-sm font-medium text-foreground-secondary">
            Latest request status
          </p>
          <div className="mt-4 min-h-8">
            {requestQuery.isPending ? (
              <output
                aria-label="Loading latest request status"
                aria-live="polite"
                className="block h-7 w-28 animate-pulse rounded bg-surface-muted"
              />
            ) : requestQuery.isError ? (
              <p className="text-sm text-foreground-secondary">
                Status unavailable
              </p>
            ) : latestRequest ? (
              <WorkRequestStatus status={latestRequest.status} />
            ) : (
              <p className="text-sm text-foreground-secondary">
                No requests yet
              </p>
            )}
          </div>
          <p className="mt-2 text-sm text-foreground-secondary">
            Based on your most recently submitted request
          </p>
        </article>
      </section>

      <section aria-labelledby="recent-requests-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              className="font-display text-3xl tracking-tight text-foreground"
              id="recent-requests-heading"
            >
              Recent service requests
            </h2>
            <p className="mt-1 text-sm text-foreground-secondary">
              Your latest submissions and their current status.
            </p>
          </div>
          <Link
            className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
            href="/citizen/requests"
          >
            View all requests
          </Link>
        </div>
        <WorkRequestList
          emptyDescription="Your submitted service requests will appear here, along with their department and current status."
          emptyTitle="No service requests yet"
          error={requestQuery.error}
          isError={requestQuery.isError}
          isFetching={requestQuery.isFetching}
          isPending={requestQuery.isPending}
          onRetry={() => void requestQuery.refetch()}
          requests={requestQuery.data?.data}
        />
      </section>
    </div>
  );
}
