"use client";

import { useForm } from "@tanstack/react-form";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { QuotationStatusBadge } from "@/components/phase7/status-badge";
import { EditDialog } from "@/components/shared/edit-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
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
import {
  useCreateQuotation,
  useMyQuotations,
  useStaffInvitations,
  useUpdateQuotation,
} from "@/hooks/use-phase7";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { Quotation, QuotationStatus } from "@/types/phase7";
import { updateQuotationSchema } from "@/validations/phase7";

type Filter = "ALL" | QuotationStatus;

export function StaffQuotationsPage() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Quotation | null>(null);
  const [serverError, setServerError] = useState("");
  const [creating, setCreating] = useState(false);
  const [createRequestId, setCreateRequestId] = useState("");
  const [createFee, setCreateFee] = useState("");
  const query = useMyQuotations({
    page,
    limit: 10,
    status: filter === "ALL" ? undefined : filter,
  });
  const update = useUpdateQuotation();
  const create = useCreateQuotation();
  const acceptedInvitations = useStaffInvitations({
    page: 1,
    limit: 100,
    status: "ACCEPTED",
  });

  const submitCreate = async () => {
    setServerError("");
    const fee = Number(createFee);
    if (!createRequestId) {
      setServerError("Select an accepted invitation.");
      return;
    }
    if (!Number.isFinite(fee) || fee <= 0) {
      setServerError("Enter a proposed fee greater than zero.");
      return;
    }
    try {
      await create.mutateAsync({
        requestId: createRequestId,
        proposedFee: fee,
      });
      toast.success("Quotation submitted.");
      setCreating(false);
      setCreateRequestId("");
      setCreateFee("");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not submit the quotation.";
      setServerError(message);
      toast.error(message);
    }
  };

  const form = useForm({
    defaultValues: { proposedFee: editing ? Number(editing.proposedFee) : 0 },
    onSubmit: async ({ value }) => {
      if (!editing) return;
      setServerError("");
      const parsed = updateQuotationSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(parsed.error.issues[0]?.message ?? "Check the fee.");
        return;
      }
      try {
        await update.mutateAsync({
          id: editing.id,
          proposedFee: parsed.data.proposedFee,
        });
        toast.success("Quotation fee updated.");
        setEditing(null);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Could not update the quotation.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  const openEdit = (quotation: Quotation) => {
    setServerError("");
    form.reset({ proposedFee: Number(quotation.proposedFee) });
    setEditing(quotation);
  };

  return (
    <AuthGuard allowedRoles={["STAFF"]}>
      <DashboardShell
        title="My quotations"
        roleLabel="Service provider"
        navigation={getDashboardNavigation("STAFF")}
      >
        <div className="mx-auto max-w-6xl">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            My quotations
          </h1>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => setCreating(true)}>Create quotation</Button>
          </div>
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
            ) : (query.data?.data ?? []).length === 0 ? (
              <EmptyState
                title="No quotations"
                description="No quotations match the selected status."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request</TableHead>
                    <TableHead>Proposed fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(query.data?.data ?? []).map((quotation) => (
                    <TableRow key={quotation.id}>
                      <TableCell>
                        <Link
                          href={`/dashboard/staff/quotations/${quotation.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {quotation.request?.title ?? "Work request"}
                        </Link>
                      </TableCell>
                      <TableCell>{quotation.proposedFee}</TableCell>
                      <TableCell>
                        <QuotationStatusBadge status={quotation.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={quotation.status !== "PENDING"}
                            onClick={() => openEdit(quotation)}
                          >
                            Edit fee
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>

        <EditDialog
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          title="Edit proposed fee"
          pending={update.isPending}
          onSubmit={() => void form.handleSubmit()}
        >
          {serverError ? (
            <p className="mb-4 text-sm text-destructive" role="alert">
              {serverError}
            </p>
          ) : null}
          <form.Field name="proposedFee">
            {(field) => (
              <FormField label="Proposed fee" htmlFor="quotation-fee">
                <Input
                  id="quotation-fee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={field.state.value}
                  onChange={(event) =>
                    field.handleChange(
                      event.target.value === ""
                        ? 0
                        : Number(event.target.value),
                    )
                  }
                />
              </FormField>
            )}
          </form.Field>
        </EditDialog>
        <FoundationDialog
          open={creating}
          onOpenChange={setCreating}
          title="Create quotation"
          description="Submit a fee only for an accepted invitation."
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => setCreating(false)}
                disabled={create.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={() => void submitCreate()}
                disabled={create.isPending}
              >
                {create.isPending ? "Submitting..." : "Submit quotation"}
              </Button>
            </>
          }
        >
          {serverError ? (
            <p className="mb-4 text-sm text-destructive" role="alert">
              {serverError}
            </p>
          ) : null}
          {acceptedInvitations.isLoading ? (
            <LoadingState label="Loading accepted invitations..." />
          ) : acceptedInvitations.isError ? (
            <ErrorState
              title="Could not load accepted invitations"
              onRetry={() => void acceptedInvitations.refetch()}
            />
          ) : (
            <div className="grid gap-4">
              <label
                className="grid gap-1 text-sm"
                htmlFor="accepted-invitation"
              >
                Accepted invitation
                <select
                  id="accepted-invitation"
                  className="h-10 rounded-md border border-border bg-surface px-3"
                  value={createRequestId}
                  onChange={(event) => setCreateRequestId(event.target.value)}
                >
                  <option value="">Select an accepted invitation</option>
                  {(acceptedInvitations.data?.data ?? []).map((invitation) => (
                    <option key={invitation.id} value={invitation.requestId}>
                      {invitation.request?.title ?? "Work request"}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm" htmlFor="create-fee">
                Proposed fee
                <Input
                  id="create-fee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={createFee}
                  onChange={(event) => setCreateFee(event.target.value)}
                />
              </label>
            </div>
          )}
        </FoundationDialog>
      </DashboardShell>
    </AuthGuard>
  );
}
