import { Button } from "@/components/ui/button";
import type { CitizenWorkRequest, WorkStatus } from "../types/work-request";

const statusLabels: Record<WorkStatus, string> = {
  PENDING: "Pending",
  REQUESTED: "Requested",
  ACCEPTED: "Accepted",
  CITIZEN_ACCEPTED: "Accepted by you",
  CITIZEN_DECLINED: "Declined by you",
  ADVANCE_PAID: "Advance paid",
  ASSIGNED: "Assigned",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
};

const statusStyles: Record<WorkStatus, string> = {
  PENDING: "bg-amber/10 text-amber",
  REQUESTED: "bg-amber/10 text-amber",
  ACCEPTED: "bg-primary-soft text-primary",
  CITIZEN_ACCEPTED: "bg-primary-soft text-primary",
  CITIZEN_DECLINED: "bg-danger/10 text-danger",
  ADVANCE_PAID: "bg-primary-soft text-primary",
  ASSIGNED: "bg-primary-soft text-primary",
  COMPLETED: "bg-success/10 text-success",
  REJECTED: "bg-danger/10 text-danger",
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

export function WorkRequestStatus({ status }: { status: WorkStatus }) {
  return (
    <span
      className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function WorkRequestSkeletons() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading service requests"
      aria-live="polite"
    >
      <ul className="space-y-3">
        {[1, 2, 3].map((item) => (
          <li
            className="animate-pulse border border-border bg-surface p-5"
            key={item}
          >
            <div className="h-5 w-2/3 rounded bg-surface-muted" />
            <div className="mt-3 h-4 w-1/3 rounded bg-surface-muted" />
            <div className="mt-5 h-4 w-1/4 rounded bg-surface-muted" />
          </li>
        ))}
      </ul>
    </section>
  );
}

interface WorkRequestListProps {
  emptyDescription: string;
  emptyTitle: string;
  error: unknown;
  isError: boolean;
  isFetching: boolean;
  isPending: boolean;
  onRetry: () => void;
  requests?: readonly CitizenWorkRequest[];
}

export function WorkRequestList({
  emptyDescription,
  emptyTitle,
  error,
  isError,
  isFetching,
  isPending,
  onRetry,
  requests,
}: WorkRequestListProps) {
  if (isPending) {
    return <WorkRequestSkeletons />;
  }

  if (isError) {
    return (
      <section
        aria-labelledby="request-load-error-heading"
        className="border border-danger/30 bg-surface p-6"
        role="alert"
      >
        <h3
          className="font-semibold text-foreground"
          id="request-load-error-heading"
        >
          We couldn&apos;t load your requests
        </h3>
        <p className="mt-2 text-sm leading-6 text-foreground-secondary">
          {error instanceof Error
            ? error.message
            : "Please check your connection and try again."}
        </p>
        <Button className="mt-4" disabled={isFetching} onClick={onRetry}>
          {isFetching ? "Retrying…" : "Try again"}
        </Button>
      </section>
    );
  }

  if (!requests?.length) {
    return (
      <section className="border border-border bg-surface p-6 sm:p-8">
        <h3 className="font-display text-2xl tracking-tight text-foreground">
          {emptyTitle}
        </h3>
        <p className="mt-2 max-w-xl text-sm leading-6 text-foreground-secondary">
          {emptyDescription}
        </p>
      </section>
    );
  }

  return (
    <div aria-busy={isFetching}>
      <ul className="space-y-3">
        {requests.map((request) => (
          <li
            className="border border-border bg-surface p-5 sm:p-6"
            key={request.id}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h3 className="break-words font-semibold text-foreground">
                  {request.title}
                </h3>
                <p className="mt-1 text-sm text-foreground-secondary">
                  {request.department.name}
                </p>
              </div>
              <WorkRequestStatus status={request.status} />
            </div>
            <p className="mt-4 text-xs text-foreground-secondary">
              Submitted{" "}
              <time dateTime={request.createdAt}>
                {formatDate(request.createdAt)}
              </time>
            </p>
          </li>
        ))}
      </ul>
      {isFetching && (
        <output className="mt-3 text-sm text-foreground-secondary">
          Updating requests…
        </output>
      )}
    </div>
  );
}
