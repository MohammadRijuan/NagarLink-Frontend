"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { WorkRequestStatus } from "@/features/work-requests/components/work-request-list";
import { useManagerWorkRequests } from "@/features/work-requests/hooks/use-work-requests";

const REQUESTS_PER_PAGE = 10;

export function ManagerRequestsPage() {
  const [page, setPage] = useState(1);
  const requestQuery = useManagerWorkRequests(page, REQUESTS_PER_PAGE);
  const pagination = requestQuery.data?.meta;

  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Manager workspace
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Service requests
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-secondary">
          Review new requests, invite eligible staff, and track progress across
          your department.
        </p>
      </section>

      {requestQuery.isPending && (
        <p className="text-sm text-foreground-secondary">Loading requests…</p>
      )}
      {requestQuery.isError && (
        <p className="text-sm text-danger">
          We could not load requests. Please try again.
        </p>
      )}
      {requestQuery.isSuccess && requestQuery.data.data.length === 0 && (
        <section className="border border-border bg-surface p-6">
          <p className="text-sm text-foreground-secondary">
            No service requests have been submitted yet.
          </p>
        </section>
      )}

      <ul className="space-y-3">
        {requestQuery.data?.data.map((request) => (
          <li
            className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-5"
            key={request.id}
          >
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{request.title}</p>
              <p className="text-sm text-foreground-secondary">
                {request.department.name}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <WorkRequestStatus status={request.status} />
              <Link
                className="font-semibold text-primary underline-offset-4 hover:underline"
                href={`/manager/requests/view?id=${request.id}`}
              >
                Review
              </Link>
            </div>
          </li>
        ))}
      </ul>

      {pagination && pagination.totalPages > 1 && (
        <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Button
            disabled={page <= 1 || requestQuery.isFetching}
            onClick={() => setPage((current) => current - 1)}
            variant="secondary"
          >
            Previous
          </Button>
          <p className="text-sm text-foreground-secondary">
            Page {page} of {pagination.totalPages}
          </p>
          <Button
            disabled={page >= pagination.totalPages || requestQuery.isFetching}
            onClick={() => setPage((current) => current + 1)}
            variant="secondary"
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
