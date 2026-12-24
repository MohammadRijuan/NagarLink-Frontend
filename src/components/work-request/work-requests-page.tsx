"use client";

import { useForm } from "@tanstack/react-form";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError } from "@/api/client";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DeleteConfirmationDialog } from "@/components/shared/delete-confirmation-dialog";
import { EditDialog } from "@/components/shared/edit-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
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
import { Textarea } from "@/components/ui/textarea";
import {
  useDeleteWorkRequest,
  useUpdateWorkRequest,
  useWorkRequests,
} from "@/hooks/use-work-request";
import { useAssignments } from "@/hooks/use-phase9";
import { citizenRoutes } from "@/routes/citizen";
import {
  getDashboardNavigation,
  getDashboardRoleConfig,
} from "@/routes/dashboard";
import type { WorkRequest, WorkRequestStatus } from "@/types/work-request";
import { updateWorkRequestSchema } from "@/validations/work-request";
import {
  deleteErrorMessage,
  WorkRequestStatusBadge,
} from "./work-request-status";

type StatusFilter = "ALL" | WorkRequestStatus;

const statusTabs = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "REQUESTED", label: "Requested" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "CITIZEN_ACCEPTED", label: "Citizen accepted" },
  { value: "CITIZEN_DECLINED", label: "Citizen declined" },
  { value: "ADVANCE_PAID", label: "Advance paid" },
  { value: "REJECTED", label: "Rejected" },
] satisfies { value: StatusFilter; label: string }[];

export function WorkRequestsPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortBy, setSortBy] = useState<"createdAt" | "updatedAt" | "title">(
    "createdAt",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [editing, setEditing] = useState<WorkRequest | null>(null);
  const [deleting, setDeleting] = useState<WorkRequest | null>(null);
  const [serverError, setServerError] = useState("");

  const query = useWorkRequests({
    page,
    limit: 10,
    sortBy,
    sortOrder,
    searchTerm: searchTerm.trim() || undefined,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });
  const assignmentsQuery = useAssignments();
  const assignedRequestIds = new Set(
    (assignmentsQuery.data?.data ?? [])
      .map((assignment) => assignment.requestId ?? assignment.request?.id)
      .filter((id): id is string => Boolean(id)),
  );
  const updateMutation = useUpdateWorkRequest(editing?.id ?? "");
  const deleteMutation = useDeleteWorkRequest();

  const form = useForm({
    defaultValues: {
      title: editing?.title ?? "",
      description: editing?.description ?? "",
      division: editing?.division ?? "",
      city: editing?.city ?? "",
      postalCode: editing?.postalCode ?? "",
      phone: editing?.phone ?? "",
    },
    onSubmit: async ({ value }) => {
      if (!editing) return;
      setServerError("");
      const parsed = updateWorkRequestSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(
          parsed.error.issues[0]?.message ?? "Check the form values.",
        );
        return;
      }
      try {
        await updateMutation.mutateAsync(parsed.data);
        toast.success("Work request updated.");
        setEditing(null);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Could not update the work request.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  const openEdit = (request: WorkRequest) => {
    setServerError("");
    form.reset({
      title: request.title,
      description: request.description,
      division: request.division,
      city: request.city,
      postalCode: request.postalCode,
      phone: request.phone ?? "",
    });
    setEditing(request);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success("Work request deleted.");
      setDeleting(null);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? deleteErrorMessage(error.statusCode, error.message)
          : error instanceof Error
            ? error.message
            : "Could not delete the work request.";
      toast.error(message);
    }
  };

  const roleConfig = getDashboardRoleConfig("CITIZEN");

  return (
    <AuthGuard allowedRoles={["CITIZEN"]}>
      <DashboardShell
        title="My work requests"
        roleLabel={roleConfig.roleLabel}
        navigation={getDashboardNavigation("CITIZEN")}
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
                Citizen workspace
              </p>
              <h1 className="mt-2 font-heading text-2xl font-semibold text-foreground sm:text-3xl">
                My work requests
              </h1>
            </div>
            <Link
              href={citizenRoutes.newWorkRequest}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              <Plus className="size-4" aria-hidden="true" />
              New request
            </Link>
          </div>

          <div className="mt-6">
            <StatusTabs
              ariaLabel="Work request status"
              value={statusFilter}
              onValueChange={setStatusFilter}
              tabs={statusTabs}
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <label className="sr-only" htmlFor="work-request-search">
                Search work requests
              </label>
              <Input
                id="work-request-search"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setPage(1);
                }}
                placeholder="Search requests"
              />
            </div>
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="work-request-sort">
                Sort work requests
              </label>
              <select
                id="work-request-sort"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(
                    event.target.value as "createdAt" | "updatedAt" | "title",
                  )
                }
                className="h-10 rounded-md border border-border bg-surface px-3 text-sm text-foreground"
              >
                <option value="createdAt">Newest field</option>
                <option value="updatedAt">Last updated</option>
                <option value="title">Title</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  setSortOrder((current) =>
                    current === "asc" ? "desc" : "asc",
                  )
                }
                className="h-10 rounded-md border border-border bg-surface px-3 text-sm font-medium text-foreground hover:bg-muted"
              >
                {sortOrder === "desc" ? "Descending" : "Ascending"}
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading work requests..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load work requests"
                description={
                  query.error instanceof Error
                    ? query.error.message
                    : "Try loading the request list again."
                }
                onRetry={() => void query.refetch()}
              />
            ) : (
              (() => {
                const requests = query.data?.data ?? [];
                const filtered = requests.filter(
                  (request) =>
                    request.status !== "ASSIGNED" &&
                    request.status !== "COMPLETED" &&
                    !assignedRequestIds.has(request.id),
                );
                if (filtered.length === 0) {
                  return (
                    <EmptyState
                      title={
                        statusFilter === "ALL"
                          ? "No work requests"
                          : "No requests with this status"
                      }
                      description={
                          statusFilter === "ALL"
                            ? "Create a work request when department discovery is available. Assigned work is shown under Assignments."
                          : "The current page has no requests matching this status."
                      }
                    />
                  );
                }
                return (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Title</TableHead>
                          <TableHead className="w-36">Status</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Updated</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filtered.map((request) => (
                          <TableRow key={request.id}>
                            <TableCell className="w-[34%] min-w-56">
                              <Link
                                href={citizenRoutes.workRequestDetail(
                                  request.id,
                                )}
                                className="font-medium text-primary hover:underline"
                              >
                                {request.title}
                              </Link>
                            </TableCell>
                            <TableCell className="min-w-36">
                              <WorkRequestStatusBadge status={request.status} />
                            </TableCell>
                            <TableCell className="min-w-40">
                              {[request.city, request.division]
                                .filter(Boolean)
                                .join(", ") || "Not provided"}
                            </TableCell>
                            <TableCell className="min-w-32">
                              {request.updatedAt
                                ? new Date(
                                    request.updatedAt,
                                  ).toLocaleDateString("en-BD")
                                : "Not available"}
                            </TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openEdit(request)}
                                  aria-label={`Edit ${request.title}`}
                                >
                                  <Pencil className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleting(request)}
                                  aria-label={`Delete ${request.title}`}
                                  disabled={request.status !== "PENDING"}
                                  title={
                                    request.status !== "PENDING"
                                      ? "Only PENDING work requests can be deleted."
                                      : undefined
                                  }
                                >
                                  <Trash2 className="size-4 text-destructive" />
                                </Button>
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
                  onClick={() => setPage((current) => Math.max(current - 1, 1))}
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

        <EditDialog
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          title="Edit work request"
          description="You can update the documented editable fields."
          pending={updateMutation.isPending}
          onSubmit={() => void form.handleSubmit()}
        >
          {serverError ? (
            <p
              className="mb-4 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              {serverError}
            </p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <form.Field name="title">
              {(field) => (
                <FormField label="Title" htmlFor="edit-request-title">
                  <Input
                    id="edit-request-title"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="division">
              {(field) => (
                <FormField label="Division" htmlFor="edit-request-division">
                  <Input
                    id="edit-request-division"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="city">
              {(field) => (
                <FormField label="City" htmlFor="edit-request-city">
                  <Input
                    id="edit-request-city"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="postalCode">
              {(field) => (
                <FormField
                  label="Postal code"
                  htmlFor="edit-request-postal-code"
                >
                  <Input
                    id="edit-request-postal-code"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="phone">
              {(field) => (
                <FormField label="Phone" htmlFor="edit-request-phone">
                  <Input
                    id="edit-request-phone"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="description">
              {(field) => (
                <FormField
                  className="sm:col-span-2"
                  label="Description"
                  htmlFor="edit-request-description"
                >
                  <Textarea
                    id="edit-request-description"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    rows={5}
                  />
                </FormField>
              )}
            </form.Field>
          </div>
        </EditDialog>

        <DeleteConfirmationDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          recordName={deleting?.title ?? "work request"}
          onConfirm={() => void confirmDelete()}
          pending={deleteMutation.isPending}
          description="This permanently deletes the work request if it is still eligible for deletion."
        />
      </DashboardShell>
    </AuthGuard>
  );
}
