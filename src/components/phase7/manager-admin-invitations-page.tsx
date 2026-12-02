"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { InvitationStatusBadge } from "@/components/phase7/status-badge";
import { DeleteConfirmationDialog } from "@/components/shared/delete-confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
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
  useCreateStaffInvitation,
  useDeleteStaffInvitation,
  useManagedInvitations,
} from "@/hooks/use-phase7";
import { useAuth } from "@/providers/auth-provider";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { InvitationStatus, StaffInvitation } from "@/types/phase7";

type Filter = "ALL" | InvitationStatus;

export function ManagerAdminInvitationsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [requestId, setRequestId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [deleting, setDeleting] = useState<StaffInvitation | null>(null);
  const query = useManagedInvitations({
    page,
    limit: 10,
    searchTerm: searchTerm.trim() || undefined,
    status: filter === "ALL" ? undefined : filter,
  });
  const create = useCreateStaffInvitation();
  const remove = useDeleteStaffInvitation();

  const createInvitation = async () => {
    if (!requestId || !staffId) {
      toast.error("Work request and Staff member are required.");
      return;
    }
    try {
      await create.mutateAsync({ requestId, staffId });
      toast.success("Invitation created.");
      setRequestId("");
      setStaffId("");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not create the invitation.",
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Invitation deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete the invitation.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["MANAGER", "ADMIN"]}>
      <DashboardShell
        title="Invitations"
        roleLabel={user?.role === "MANAGER" ? "Manager" : "Administrator"}
        navigation={getDashboardNavigation(
          user?.role === "MANAGER" ? "MANAGER" : "ADMIN",
        )}
      >
        <div className="mx-auto max-w-6xl">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            Staff invitations
          </h1>

          <section className="mt-6 grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label
              className="grid gap-1 text-sm"
              htmlFor="invitation-request-id"
            >
              Work request ID
              <Input
                id="invitation-request-id"
                value={requestId}
                onChange={(event) => setRequestId(event.target.value)}
                placeholder="UUID"
              />
            </label>
            <label className="grid gap-1 text-sm" htmlFor="invitation-staff-id">
              Staff ID
              <Input
                id="invitation-staff-id"
                value={staffId}
                onChange={(event) => setStaffId(event.target.value)}
                placeholder="UUID"
              />
            </label>
            <Button
              disabled={create.isPending}
              onClick={() => void createInvitation()}
            >
              {create.isPending ? "Creating..." : "Create invitation"}
            </Button>
          </section>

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

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              placeholder="Search Staff or request"
              aria-label="Search invitations"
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
                description="No invitations match the selected status."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Staff</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(query.data?.data ?? []).map((invitation) => (
                    <TableRow key={invitation.id}>
                      <TableCell>
                        {invitation.request?.title ?? "Work request"}
                      </TableCell>
                      <TableCell>{invitation.staff?.name ?? "Staff"}</TableCell>
                      <TableCell>
                        <InvitationStatusBadge status={invitation.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleting(invitation)}
                          >
                            Delete
                          </Button>
                        </div>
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

        <DeleteConfirmationDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          recordName="invitation"
          onConfirm={() => void confirmDelete()}
          pending={remove.isPending}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
