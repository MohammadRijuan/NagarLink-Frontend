"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DeleteConfirmationDialog } from "@/components/shared/delete-confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusTabs } from "@/components/ui/status-tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useDeleteStaffApplication,
  useReviewStaffApplication,
  useStaffApplications,
} from "@/hooks/use-phase6";
import { useAuth } from "@/providers/auth-provider";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { ApplicationStatus, StaffApplication } from "@/types/phase6";

type Filter = "ALL" | ApplicationStatus;

export function AdminStaffApplicationsPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [deleting, setDeleting] = useState<StaffApplication | null>(null);
  const query = useStaffApplications({
    page,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
    searchTerm: searchTerm.trim() || undefined,
  });
  const review = useReviewStaffApplication();
  const remove = useDeleteStaffApplication();
  const { user } = useAuth();

  const changeStatus = async (
    application: StaffApplication,
    status: ApplicationStatus,
  ) => {
    try {
      await review.mutateAsync({ id: application.id, status });
      toast.success(`Application marked ${status.toLowerCase()}.`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update the application.",
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Staff application deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete the staff application.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["ADMIN", "MANAGER"]}>
      <DashboardShell
        title="Staff applications"
        roleLabel={user?.role === "MANAGER" ? "Manager" : "Administrator"}
        navigation={getDashboardNavigation(
          user?.role === "MANAGER" ? "MANAGER" : "ADMIN",
        )}
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Administration
          </p>
          <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
            Staff applications
          </h1>

          <div className="mt-6">
            <StatusTabs
              ariaLabel="Staff application status"
              value={filter}
              onValueChange={setFilter}
              tabs={[
                { value: "ALL", label: "All" },
                { value: "PENDING", label: "Pending" },
                { value: "APPROVED", label: "Approved" },
                { value: "REJECTED", label: "Rejected" },
              ]}
            />
          </div>

          <div className="mt-4">
            <Input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              placeholder="Search applications"
              aria-label="Search applications"
            />
          </div>

          <div className="mt-4 rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading staff applications..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load staff applications"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            ) : (
              (() => {
                const applications = (query.data?.data ?? []).filter(
                  (application) =>
                    filter === "ALL" || application.status === filter,
                );
                if (applications.length === 0) {
                  return (
                    <EmptyState
                      title="No staff applications"
                      description="No applications match the selected status or search."
                    />
                  );
                }
                return (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Applicant</TableHead>
                          <TableHead>Experience</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {applications.map((application) => (
                          <TableRow key={application.id}>
                            <TableCell className="min-w-48">
                              <p className="font-medium">
                                {application.citizen?.name ?? "Citizen"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {application.experienceDetails}
                              </p>
                            </TableCell>
                            <TableCell>
                              {application.experience} years
                            </TableCell>
                            <TableCell>
                              {[application.division, application.district]
                                .filter(Boolean)
                                .join(", ")}
                            </TableCell>
                            <TableCell>
                              <Badge>{application.status}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-1">
                                {user?.role === "ADMIN" ? (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      disabled={
                                        application.status === "APPROVED" ||
                                        review.isPending
                                      }
                                      onClick={() =>
                                        void changeStatus(
                                          application,
                                          "APPROVED",
                                        )
                                      }
                                    >
                                      Approve
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      disabled={
                                        application.status === "REJECTED" ||
                                        review.isPending
                                      }
                                      onClick={() =>
                                        void changeStatus(
                                          application,
                                          "REJECTED",
                                        )
                                      }
                                    >
                                      Reject
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => setDeleting(application)}
                                    >
                                      Delete
                                    </Button>
                                  </>
                                ) : null}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                );
              })()
            )}
          </div>

          {query.data?.meta ? (
            <div className="mt-4 flex justify-between text-sm text-muted-foreground">
              <span>
                Page {query.data.meta.page} of{" "}
                {Math.max(query.data.meta.totalPages, 1)}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= query.data.meta.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <DeleteConfirmationDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          recordName="staff application"
          onConfirm={() => void confirmDelete()}
          pending={remove.isPending}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
