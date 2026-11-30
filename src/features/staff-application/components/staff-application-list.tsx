"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/errors";
import {
  useReviewStaffApplication,
  useStaffApplications,
} from "../hooks/use-staff-application";
import type { StaffApplicationStatus } from "../types/staff-application";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "This action could not be completed. Please try again.";
}

const statusStyles: Record<StaffApplicationStatus, string> = {
  PENDING: "bg-amber/10 text-amber",
  APPROVED: "bg-success/10 text-success",
  REJECTED: "bg-danger/10 text-danger",
};

export function StaffApplicationList() {
  const [page, setPage] = useState(1);
  const applicationsQuery = useStaffApplications(page, 10);
  const reviewApplication = useReviewStaffApplication();

  if (applicationsQuery.isPending) {
    return (
      <p className="text-sm text-foreground-secondary">Loading applications…</p>
    );
  }

  if (applicationsQuery.isError) {
    return (
      <p className="text-sm text-danger">
        {errorMessage(applicationsQuery.error)}
      </p>
    );
  }

  const applications = applicationsQuery.data.data;
  const pagination = applicationsQuery.data.meta;

  if (applications.length === 0) {
    return (
      <p className="text-sm text-foreground-secondary">
        No one has applied to become staff yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {applications.map((application) => (
          <li
            className="border border-border bg-surface p-5"
            key={application.id}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-foreground">
                  {application.applicant.name}
                </p>
                <p className="text-sm text-foreground-secondary">
                  {application.applicant.email}
                  {application.applicant.phone
                    ? ` · ${application.applicant.phone}`
                    : ""}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[application.status]}`}
              >
                {application.status.toLowerCase()}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-medium text-foreground">Experience</dt>
                <dd className="text-foreground-secondary">
                  {application.experience} years
                </dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Location</dt>
                <dd className="text-foreground-secondary">
                  {application.applicant.address},{" "}
                  {application.applicant.district},{" "}
                  {application.applicant.division}{" "}
                  {application.applicant.postalCode}
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-sm leading-6 text-foreground-secondary">
              {application.experienceDetails}
            </p>
            {application.status === "PENDING" && (
              <div className="mt-4 flex flex-wrap gap-3">
                <Button
                  disabled={reviewApplication.isPending}
                  onClick={() =>
                    reviewApplication.mutate(
                      { id: application.id, status: "APPROVED" },
                      {
                        onSuccess: () =>
                          toast.success(
                            `${application.applicant.name} approved as staff.`,
                          ),
                        onError: (error) => toast.error(errorMessage(error)),
                      },
                    )
                  }
                >
                  Approve
                </Button>
                <Button
                  disabled={reviewApplication.isPending}
                  onClick={() =>
                    reviewApplication.mutate(
                      { id: application.id, status: "REJECTED" },
                      {
                        onSuccess: () => toast.success("Application rejected."),
                        onError: (error) => toast.error(errorMessage(error)),
                      },
                    )
                  }
                  variant="secondary"
                >
                  Reject
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {pagination.totalPages > 1 && (
        <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Button
            disabled={page <= 1 || applicationsQuery.isFetching}
            onClick={() => setPage((current) => current - 1)}
            variant="secondary"
          >
            Previous
          </Button>
          <p className="text-sm text-foreground-secondary">
            Page {page} of {pagination.totalPages}
          </p>
          <Button
            disabled={
              page >= pagination.totalPages || applicationsQuery.isFetching
            }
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
