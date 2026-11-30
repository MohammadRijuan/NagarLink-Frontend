"use client";

import { WorkRequestTable } from "@/features/work-requests/components/work-request-table";
import { useManagerWorkRequests } from "@/features/work-requests/hooks/use-work-requests";

export function ManagerRequestsPage() {
  const requestQuery = useManagerWorkRequests(1, 100);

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

      <WorkRequestTable
        citizenColumn
        detailHrefBase="/manager/requests/view"
        emptyDescription="No service requests match this filter."
        error={requestQuery.error}
        isError={requestQuery.isError}
        isPending={requestQuery.isPending}
        requests={requestQuery.data?.data}
      />
    </div>
  );
}
