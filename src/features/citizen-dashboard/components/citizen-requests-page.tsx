"use client";

import { WorkRequestTable } from "@/features/work-requests/components/work-request-table";
import { useCitizenWorkRequests } from "@/features/work-requests/hooks/use-work-requests";

export function CitizenRequestsPage() {
  const requestQuery = useCitizenWorkRequests(1, 100);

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

      <WorkRequestTable
        detailHrefBase="/citizen/requests/view"
        emptyDescription="When you submit a service request, it will appear here."
        error={requestQuery.error}
        isError={requestQuery.isError}
        isPending={requestQuery.isPending}
        requests={requestQuery.data?.data}
      />
    </div>
  );
}
