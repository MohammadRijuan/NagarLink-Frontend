"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { WorkRequestList } from "@/features/work-requests/components/work-request-list";
import { useCitizenWorkRequests } from "@/features/work-requests/hooks/use-work-requests";

const REQUESTS_PER_PAGE = 10;

export function CitizenRequestsPage() {
  const [page, setPage] = useState(1);
  const requestQuery = useCitizenWorkRequests(page, REQUESTS_PER_PAGE);
  const pagination = requestQuery.data?.meta;

  return (
    <div className="space-y-6">
      <section aria-labelledby="my-requests-heading">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Citizen dashboard
        </p>
        <h1
          className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl"
          id="my-requests-heading"
        >
          My service requests
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-secondary">
          View the requests submitted from your account and their current
          progress.
        </p>
      </section>

      {pagination && (
        <p className="text-sm text-foreground-secondary" aria-live="polite">
          {pagination.total.toLocaleString("en")}{" "}
          {pagination.total === 1 ? "request" : "requests"}
        </p>
      )}

      <WorkRequestList
        emptyDescription="When you submit a service request, it will appear here."
        emptyTitle="No service requests yet"
        error={requestQuery.error}
        isError={requestQuery.isError}
        isFetching={requestQuery.isFetching}
        isPending={requestQuery.isPending}
        onRetry={() => void requestQuery.refetch()}
        requests={requestQuery.data?.data}
      />

      {pagination && pagination.totalPages > 1 && (
        <nav
          aria-label="Service request pages"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"
        >
          <Button
            disabled={page <= 1 || requestQuery.isFetching}
            onClick={() => setPage((currentPage) => currentPage - 1)}
            variant="secondary"
          >
            Previous
          </Button>
          <p aria-live="polite" className="text-sm text-foreground-secondary">
            Page {page} of {pagination.totalPages}
          </p>
          <Button
            disabled={page >= pagination.totalPages || requestQuery.isFetching}
            onClick={() => setPage((currentPage) => currentPage + 1)}
            variant="secondary"
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
