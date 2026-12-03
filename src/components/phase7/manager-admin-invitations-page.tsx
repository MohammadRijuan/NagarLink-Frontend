"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { InvitationStatusBadge } from "@/components/phase7/status-badge";
import { DeleteConfirmationDialog } from "@/components/shared/delete-confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { FoundationDialog } from "@/components/ui/dialog";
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
import { useAllStaffRecords } from "@/hooks/use-phase6";
import {
  useCreateStaffInvitation,
  useDeleteStaffInvitation,
  useManagedInvitations,
} from "@/hooks/use-phase7";
import { useWorkRequest, useWorkRequests } from "@/hooks/use-work-request";
import { useAuth } from "@/providers/auth-provider";
import { adminRoutes } from "@/routes/admin";
import { getDashboardNavigation } from "@/routes/dashboard";
import { managerRoutes } from "@/routes/manager";
import type { StaffRecord } from "@/types/phase6";
import type { InvitationStatus, StaffInvitation } from "@/types/phase7";

type Filter = "ALL" | InvitationStatus;

export function ManagerAdminInvitationsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [requestId, setRequestId] = useState("");
  const [viewingStaff, setViewingStaff] = useState<StaffRecord | null>(null);
  const [deleting, setDeleting] = useState<StaffInvitation | null>(null);
  const query = useManagedInvitations({
    page,
    limit: 10,
    searchTerm: searchTerm.trim() || undefined,
    status: filter === "ALL" ? undefined : filter,
  });
  const create = useCreateStaffInvitation();
  const remove = useDeleteStaffInvitation();
  const invitationHref =
    user?.role === "MANAGER"
      ? managerRoutes.invitationDetail
      : adminRoutes.invitationDetail;
  const requests = useWorkRequests({
    page: 1,
    limit: 100,
    status: "REQUESTED",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const staff = useAllStaffRecords();
  const staffById = new Map(
    (staff.data?.data ?? []).map((person) => [person.id, person]),
  );
  const selectedRequestQuery = useWorkRequest(requestId);
  const selectedRequest =
    selectedRequestQuery.data?.data ??
    (requests.data?.data ?? []).find((request) => request.id === requestId);

  useEffect(() => {
    const presetRequestId = new URLSearchParams(window.location.search).get(
      "requestId",
    );
    if (presetRequestId) setRequestId(presetRequestId);
  }, []);

  const createInvitation = async (staffId: string) => {
    if (!requestId || !staffId) {
      toast.error("Choose a request and matching Staff member.");
      return;
    }
    try {
      await create.mutateAsync({ requestId, staffId });
      toast.success("Invitation created.");
      void selectedRequestQuery.refetch();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not create the invitation.",
      );
    }
  };

  const departmentId = selectedRequest?.department?.id;
  const invitedStaffIds = new Set(
    (selectedRequest?.staffInvitations ?? []).map(
      (invitation) => invitation.staffId,
    ),
  );
  const eligibleStaff = (staff.data?.data ?? []).filter((person) => {
    const hasDepartmentCategory = (person.staffCategories ?? []).some(
      ({ category }) =>
        category.departmentId === departmentId ||
        category.department?.id === departmentId,
    );
    return (
      person.isActive !== false &&
      person.isDeleted !== true &&
      selectedRequest?.status === "REQUESTED" &&
      hasDepartmentCategory &&
      !invitedStaffIds.has(person.id)
    );
  });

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

          <section className="mt-6 rounded-lg border border-border bg-surface p-4">
            <label className="grid gap-1 text-sm" htmlFor="invitation-request">
              Accepted work request
              <select
                id="invitation-request"
                value={requestId}
                onChange={(event) => setRequestId(event.target.value)}
                className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              >
                <option value="">Choose an accepted request</option>
                {[
                  ...(requests.data?.data ?? []),
                  ...(selectedRequest &&
                  !(requests.data?.data ?? []).some(
                    (request) => request.id === selectedRequest.id,
                  )
                    ? [selectedRequest]
                    : []),
                ].map((request) => (
                  <option key={request.id} value={request.id}>
                    {request.title} — {request.department?.name} —{" "}
                    {request.city}, {request.division}
                  </option>
                ))}
              </select>
            </label>
          </section>
          {requests.isError || staff.isError || selectedRequestQuery.isError ? (
            <p className="mt-2 text-sm text-destructive">
              Could not load request or matching Staff data. Retry and try
              again.
            </p>
          ) : null}
          {selectedRequest?.status === "REQUESTED" ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Showing active Staff assigned to {selectedRequest.department.name}
              categories. The invite action supplies the IDs automatically.
            </p>
          ) : null}
          <div className="mt-4 overflow-x-auto rounded-lg border border-border bg-surface">
            {!requestId ? (
              <EmptyState
                title="Choose a work request"
                description="Select an accepted request to see Staff assigned to its department categories."
              />
            ) : selectedRequest && selectedRequest.status !== "REQUESTED" ? (
              <EmptyState
                title="Accept this request first"
                description="Staff invitations are available after the request has been accepted and moved to REQUESTED."
              />
            ) : requests.isLoading ||
              staff.isLoading ||
              selectedRequestQuery.isLoading ? (
              <LoadingState label="Finding matching Staff..." />
            ) : selectedRequestQuery.isError || staff.isError ? (
              <ErrorState
                title="Could not find matching Staff"
                onRetry={() => {
                  void selectedRequestQuery.refetch();
                  void staff.refetch();
                }}
              />
            ) : eligibleStaff.length === 0 ? (
              <EmptyState
                title="No matching Staff available"
                description="No active Staff member is assigned to this request’s department categories, or all matches have already been invited."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff member</TableHead>
                    <TableHead>Division</TableHead>
                    <TableHead>City / district</TableHead>
                    <TableHead>Matching categories</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {eligibleStaff.map((person) => {
                    const matchingCategories = (person.staffCategories ?? [])
                      .map(({ category }) => category)
                      .filter(
                        (category) =>
                          category.departmentId === departmentId ||
                          category.department?.id === departmentId,
                      );
                    return (
                      <TableRow key={person.id}>
                        <TableCell>
                          <button
                            type="button"
                            className="text-left font-medium text-primary hover:underline"
                            onClick={() => setViewingStaff(person)}
                          >
                            {person.name}
                          </button>
                          <p className="text-xs text-muted-foreground">
                            {person.email}
                          </p>
                        </TableCell>
                        <TableCell>
                          {person.division || "Not provided"}
                        </TableCell>
                        <TableCell>
                          {person.district || "Not provided"}
                        </TableCell>
                        <TableCell>
                          {matchingCategories
                            .map((category) => category.name)
                            .join(", ")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            disabled={create.isPending}
                            onClick={() => void createInvitation(person.id)}
                          >
                            {create.isPending ? "Inviting..." : "Invite Staff"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>

          <FoundationDialog
            open={viewingStaff !== null}
            onOpenChange={(open) => {
              if (!open) setViewingStaff(null);
            }}
            title={viewingStaff?.name ?? "Staff details"}
            description="Staff profile and service categories"
            className="max-w-2xl"
          >
            {viewingStaff ? (
              <dl className="grid gap-4 sm:grid-cols-2">
                <StaffDetail label="Email" value={viewingStaff.email} />
                <StaffDetail label="Phone" value={viewingStaff.phone} />
                <StaffDetail label="Division" value={viewingStaff.division} />
                <StaffDetail
                  label="City / district"
                  value={viewingStaff.district}
                />
                <StaffDetail label="Address" value={viewingStaff.address} />
                <StaffDetail
                  label="Postal code"
                  value={viewingStaff.postalCode}
                />
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Department categories
                  </dt>
                  <dd className="mt-1 text-sm">
                    {(viewingStaff.staffCategories ?? [])
                      .map(({ category }) => category.name)
                      .join(", ") || "No categories assigned"}
                  </dd>
                </div>
              </dl>
            ) : null}
          </FoundationDialog>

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
                    <TableHead>Division</TableHead>
                    <TableHead>City / district</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(query.data?.data ?? []).map((invitation) => (
                    <TableRow key={invitation.id}>
                      <TableCell>
                        <Link
                          href={invitationHref(invitation.id)}
                          className="font-medium text-primary hover:underline"
                        >
                          {invitation.request?.title ?? "Work request"}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {staffById.get(invitation.staffId) ? (
                          <button
                            type="button"
                            className="text-left font-medium text-primary hover:underline"
                            onClick={() =>
                              setViewingStaff(
                                staffById.get(invitation.staffId) ?? null,
                              )
                            }
                          >
                            {invitation.staff?.name ?? "Staff"}
                          </button>
                        ) : (
                          (invitation.staff?.name ?? "Staff")
                        )}
                      </TableCell>
                      <TableCell>
                        {staffById.get(invitation.staffId)?.division ||
                          "Not provided"}
                      </TableCell>
                      <TableCell>
                        {staffById.get(invitation.staffId)?.district ||
                          "Not provided"}
                      </TableCell>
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

function StaffDetail({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm">{value || "Not provided"}</dd>
    </div>
  );
}
