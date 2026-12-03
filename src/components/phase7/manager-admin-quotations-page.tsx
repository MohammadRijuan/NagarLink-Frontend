"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { QuotationStatusBadge } from "@/components/phase7/status-badge";
import { DeleteConfirmationDialog } from "@/components/shared/delete-confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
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
  useAllQuotations,
  useDeleteQuotation,
  useUpdateQuotationStatus,
} from "@/hooks/use-phase7";
import { useAuth } from "@/providers/auth-provider";
import { adminRoutes } from "@/routes/admin";
import { getDashboardNavigation } from "@/routes/dashboard";
import { managerRoutes } from "@/routes/manager";
import type { Quotation, QuotationStatus } from "@/types/phase7";

type Filter = "ALL" | QuotationStatus;

export function ManagerAdminQuotationsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<Quotation | null>(null);
  const query = useAllQuotations({
    page,
    limit: 10,
    status: filter === "ALL" ? undefined : filter,
  });
  const review = useUpdateQuotationStatus();
  const remove = useDeleteQuotation();
  const quotationHref =
    user?.role === "MANAGER"
      ? managerRoutes.quotationDetail
      : adminRoutes.quotationDetail;

  const changeStatus = async (
    quotation: Quotation,
    status: QuotationStatus,
  ) => {
    try {
      await review.mutateAsync({ id: quotation.id, status });
      toast.success(
        status === "APPROVED" ? "Quotation approved." : "Quotation rejected.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not review the quotation.",
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Quotation deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete the quotation.",
      );
    }
  };

  const quotations =
    query.data?.data?.data ??
    (Array.isArray(query.data?.data) ? query.data.data : []);
  const meta = query.data?.data?.meta ?? query.data?.meta;

  return (
    <AuthGuard allowedRoles={["MANAGER", "ADMIN"]}>
      <DashboardShell
        title="Quotations"
        roleLabel={user?.role === "MANAGER" ? "Manager" : "Administrator"}
        navigation={getDashboardNavigation(
          user?.role === "MANAGER" ? "MANAGER" : "ADMIN",
        )}
      >
        <div className="mx-auto max-w-6xl">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            Quotations
          </h1>
          <div className="mt-6">
            <StatusTabs
              ariaLabel="Quotation status"
              value={filter}
              onValueChange={(value) => {
                setFilter(value);
                setPage(1);
              }}
              tabs={[
                { value: "ALL", label: "All" },
                { value: "PENDING", label: "Pending" },
                { value: "APPROVED", label: "Approved" },
                { value: "REJECTED", label: "Rejected" },
              ]}
            />
          </div>
          <div className="mt-4 rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading quotations..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load quotations"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            ) : quotations.length === 0 ? (
              <EmptyState
                title="No quotations"
                description="No quotations match the selected status."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Staff</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotations.map((quotation) => (
                    <TableRow key={quotation.id}>
                      <TableCell>
                        <Link
                          href={quotationHref(quotation.id)}
                          className="font-medium text-primary hover:underline"
                        >
                          {quotation.request?.title ?? "Work request"}
                        </Link>
                      </TableCell>
                      <TableCell>{quotation.staff?.name ?? "Staff"}</TableCell>
                      <TableCell>{quotation.proposedFee}</TableCell>
                      <TableCell>
                        <QuotationStatusBadge status={quotation.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {quotation.status === "PENDING" ? (
                            <>
                              <Button
                                size="sm"
                                disabled={review.isPending}
                                onClick={() =>
                                  void changeStatus(quotation, "APPROVED")
                                }
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={review.isPending}
                                onClick={() =>
                                  void changeStatus(quotation, "REJECTED")
                                }
                              >
                                Reject
                              </Button>
                            </>
                          ) : null}
                          {user?.role === "ADMIN" &&
                          quotation.status === "PENDING" ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setDeleting(quotation)}
                            >
                              Delete
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          {meta ? (
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {meta.page} of {Math.max(meta.totalPages, 1)}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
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
          recordName="quotation"
          onConfirm={() => void confirmDelete()}
          pending={remove.isPending}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
