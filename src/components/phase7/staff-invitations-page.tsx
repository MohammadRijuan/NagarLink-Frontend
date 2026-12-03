"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { InvitationStatusBadge } from "@/components/phase7/status-badge";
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
  useRespondStaffInvitation,
  useStaffInvitations,
} from "@/hooks/use-phase7";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { InvitationStatus, StaffInvitation } from "@/types/phase7";

type Filter = "ALL" | InvitationStatus;

export function StaffInvitationsPage() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [page, setPage] = useState(1);
  const query = useStaffInvitations({
    page,
    limit: 10,
    status: filter === "ALL" ? undefined : filter,
  });
  const respond = useRespondStaffInvitation();

  const respondToInvitation = async (
    invitation: StaffInvitation,
    status: "ACCEPTED" | "REJECTED",
  ) => {
    try {
      await respond.mutateAsync({ id: invitation.id, payload: { status } });
      toast.success(
        status === "ACCEPTED" ? "Invitation accepted." : "Invitation rejected.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not respond to the invitation.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["STAFF"]}>
      <DashboardShell
        title="My invitations"
        roleLabel="Service provider"
        navigation={getDashboardNavigation("STAFF")}
      >
        <div className="mx-auto max-w-6xl">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            Work invitations
          </h1>
          <div className="mt-6">
            <StatusTabs
              ariaLabel="Invitation status"
              value={filter}
              onValueChange={(value) => {
                setFilter(value);
                setPage(1);
              }}
              tabs={[
                { value: "ALL", label: "All" },
                { value: "REQUESTED", label: "Requested" },
                { value: "ACCEPTED", label: "Accepted" },
                { value: "REJECTED", label: "Rejected" },
              ]}
            />
          </div>
          <div className="mt-4 rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading invitations..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load invitations"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            ) : (query.data?.data ?? []).length === 0 ? (
              <EmptyState
                title="No invitations"
                description="You have no work invitations with the selected status."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead className="text-right">Response</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(query.data?.data ?? []).map((invitation) => (
                    <TableRow key={invitation.id}>
                      <TableCell className="min-w-48">
                        <Link
                          href={`/dashboard/staff/invitations/${invitation.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {invitation.request?.title ?? "Work request"}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {invitation.request?.description}
                        </p>
                      </TableCell>
                      <TableCell>
                        <InvitationStatusBadge status={invitation.status} />
                      </TableCell>
                      <TableCell>
                        {invitation.request?.department?.name ?? "Not provided"}
                      </TableCell>
                      <TableCell>
                        {invitation.status === "REQUESTED" ? (
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              disabled={respond.isPending}
                              onClick={() =>
                                void respondToInvitation(invitation, "ACCEPTED")
                              }
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={respond.isPending}
                              onClick={() =>
                                void respondToInvitation(invitation, "REJECTED")
                              }
                            >
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <p className="text-right text-xs text-muted-foreground">
                            Response final
                          </p>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          {query.data?.meta ? (
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Page {query.data.meta.page} of{" "}
                {Math.max(query.data.meta.totalPages, 1)}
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
                  disabled={page >= query.data.meta.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </DashboardShell>
    </AuthGuard>
  );
}
