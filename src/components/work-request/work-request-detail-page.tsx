"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowLeft, ExternalLink, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError } from "@/api/client";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { QuotationStatusBadge } from "@/components/phase7/status-badge";
import { DeleteConfirmationDialog } from "@/components/shared/delete-confirmation-dialog";
import { EditDialog } from "@/components/shared/edit-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { FoundationDialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreatePaymentSession } from "@/hooks/use-payment";
import { useSelectQuotation } from "@/hooks/use-phase7";
import {
  useDeclineWorkRequest,
  useDeleteWorkRequest,
  useUpdateWorkRequest,
  useWorkRequest,
} from "@/hooks/use-work-request";
import { citizenRoutes } from "@/routes/citizen";
import {
  getDashboardNavigation,
  getDashboardRoleConfig,
} from "@/routes/dashboard";
import {
  retainPaymentId,
  verifyPaymentSessionStorage,
} from "@/utils/payment-session";
import { updateWorkRequestSchema } from "@/validations/work-request";
import {
  deleteErrorMessage,
  WorkRequestStatusBadge,
} from "./work-request-status";

export function WorkRequestDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const query = useWorkRequest(id);
  const updateMutation = useUpdateWorkRequest(id);
  const deleteMutation = useDeleteWorkRequest();
  const [editing, setEditing] = useState(false);
  const declineMutation = useDeclineWorkRequest(id);
  const [declining, setDeclining] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [selectedQuotationId, setSelectedQuotationId] = useState<string | null>(
    null,
  );
  const selectQuotation = useSelectQuotation();
  const createPayment = useCreatePaymentSession();
  const [paymentError, setPaymentError] = useState("");
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const request = query.data?.data;
  const roleConfig = getDashboardRoleConfig("CITIZEN");

  const form = useForm({
    defaultValues: {
      title: request?.title ?? "",
      description: request?.description ?? "",
      division: request?.division ?? "",
      city: request?.city ?? "",
      postalCode: request?.postalCode ?? "",
      phone: request?.phone ?? "",
    },
    onSubmit: async ({ value }) => {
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
        setEditing(false);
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

  const openEdit = () => {
    if (!request) return;
    setServerError("");
    form.reset({
      title: request.title,
      description: request.description,
      division: request.division,
      city: request.city,
      postalCode: request.postalCode,
      phone: request.phone ?? "",
    });
    setEditing(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Work request deleted.");
      router.replace(citizenRoutes.workRequests);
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

  const confirmSelection = async () => {
    if (!selectedQuotationId) return;
    try {
      await selectQuotation.mutateAsync(selectedQuotationId);
      toast.success("Quotation selected.");
      setSelectedQuotationId(null);
      await query.refetch();
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.statusCode === 409
            ? "A quotation has already been selected or the request changed."
            : error.statusCode === 400
              ? "This quotation is not approved or the request is not ready."
              : error.message
          : error instanceof Error
            ? error.message
            : "Could not select the quotation.";
      toast.error(message);
      setServerError(message);
    }
  };

  const startPayment = async () => {
    setPaymentError("");
    try {
      verifyPaymentSessionStorage();
      const response = await createPayment.mutateAsync(id);
      const { paymentId, paymentUrl } = response.data;
      if (!paymentId || !paymentUrl) {
        throw new Error(
          "The backend did not return a complete payment session.",
        );
      }
      retainPaymentId(paymentId);
      window.location.assign(paymentUrl);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.statusCode === 409
            ? "A payment is already processing or awaiting review. Check its status before trying again."
            : error.statusCode === 400
              ? error.message
              : error.message
          : error instanceof Error
            ? error.message
            : "Could not start the payment session. Try again.";
      setPaymentError(message);
      toast.error(message);
    }
  };

  return (
    <AuthGuard allowedRoles={["CITIZEN"]}>
      <DashboardShell
        title="Work request details"
        roleLabel={roleConfig.roleLabel}
        navigation={getDashboardNavigation("CITIZEN")}
      >
        <div className="mx-auto max-w-5xl">
          <Link
            href={citizenRoutes.workRequests}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to work requests
          </Link>

          {query.isLoading ? (
            <div className="mt-6">
              <LoadingState label="Loading work request..." />
            </div>
          ) : query.isError ? (
            <div className="mt-6">
              <ErrorState
                title="Could not load the work request"
                description={
                  query.error instanceof Error
                    ? query.error.message
                    : "Try loading this request again."
                }
                onRetry={() => void query.refetch()}
              />
            </div>
          ) : !request ? (
            <div className="mt-6 rounded-lg border border-border bg-surface p-6">
              <h1 className="font-heading text-xl font-semibold">
                Work request not found
              </h1>
            </div>
          ) : (
            <>
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
                    Work request
                  </p>
                  <h1 className="mt-2 font-heading text-2xl font-semibold text-foreground sm:text-3xl">
                    {request.title}
                  </h1>
                  <div className="mt-3">
                    <WorkRequestStatusBadge status={request.status} />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={openEdit}>
                    <Pencil className="size-4" aria-hidden="true" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setDeleting(true)}
                    disabled={request.status !== "PENDING"}
                    title={
                      request.status !== "PENDING"
                        ? "Only PENDING work requests can be deleted."
                        : undefined
                    }
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </div>

              {request.rejectionReason ? (
                <output className="mt-6 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                  <p className="text-sm font-semibold text-destructive">
                    Rejection or manager information
                  </p>
                  <p className="mt-1 text-sm text-foreground">
                    {request.rejectionReason}
                  </p>
                </output>
              ) : null}

              <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
                <section className="rounded-lg border border-border bg-surface p-5">
                  <h2 className="font-heading text-lg font-semibold">
                    Request description
                  </h2>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                    {request.description}
                  </p>
                </section>
                <aside className="space-y-4 rounded-lg border border-border bg-surface p-5">
                  <DetailItem
                    label="Department"
                    value={request.department.name}
                  />
                  <DetailItem label="Division" value={request.division} />
                  <DetailItem label="City" value={request.city} />
                  <DetailItem label="Address" value={request.address} />
                  <DetailItem label="Postal code" value={request.postalCode} />
                  <DetailItem label="Phone" value={request.phone} />
                </aside>
              </div>

              <section className="mt-6 rounded-lg border border-border bg-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-lg font-semibold">
                      Quotations
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Compare submitted fees. Only approved quotations can be
                      selected.
                    </p>
                  </div>
                  {request.selectedQuotationId ? (
                    <QuotationStatusBadge status="APPROVED" />
                  ) : null}
                </div>
                {(request.quotations ?? []).length === 0 ? (
                  <p className="mt-5 rounded-md bg-muted px-4 py-5 text-sm text-muted-foreground">
                    No quotations are available for this request.
                  </p>
                ) : (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {(request.quotations ?? []).map((quotation) => {
                      const isSelected =
                        request.selectedQuotationId === quotation.id;
                      const selectable =
                        quotation.status === "APPROVED" &&
                        !request.selectedQuotationId &&
                        request.status === "REQUESTED";
                      return (
                        <article
                          key={quotation.id}
                          className="rounded-lg border border-border p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                Service provider
                              </p>
                              <p className="mt-1 text-sm font-semibold text-foreground">
                                {quotation.staff?.name ?? "Staff member"}
                              </p>
                              <p className="mt-1 font-heading text-xl font-semibold">
                                {quotation.proposedFee}
                              </p>
                            </div>
                            <QuotationStatusBadge
                              status={
                                isSelected ? "APPROVED" : quotation.status
                              }
                            />
                          </div>
                          {isSelected ? (
                            <p className="mt-3 text-sm font-medium text-success">
                              Selected quotation
                            </p>
                          ) : selectable ? (
                            <Button
                              className="mt-4"
                              size="sm"
                              onClick={() =>
                                setSelectedQuotationId(quotation.id)
                              }
                            >
                              Select quotation
                            </Button>
                          ) : (
                            <p className="mt-3 text-xs text-muted-foreground">
                              Not selectable
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {request.status === "REQUESTED" ||
              request.status === "CITIZEN_ACCEPTED" ? (
                <section className="mt-6 flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-heading text-lg font-semibold">
                      Not the right fit?
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      You can decline this request before paying the advance.
                      No payment is taken and all quotations are closed.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setDeclining(true)}
                    disabled={declineMutation.isPending}
                  >
                    Decline request
                  </Button>
                </section>
              ) : null}

              {request.selectedQuotationId &&
              request.status === "CITIZEN_ACCEPTED" ? (
                <section className="mt-6 rounded-lg border border-border bg-surface p-5">
                  <h2 className="font-heading text-lg font-semibold">
                    Advance payment
                  </h2>
                  {(() => {
                    const selected = request.quotations?.find(
                      (quotation) =>
                        quotation.id === request.selectedQuotationId,
                    );
                    if (!selected) {
                      return (
                        <p className="mt-2 text-sm text-muted-foreground">
                          The selected quotation details are not available.
                          Refresh this request or contact support before paying.
                        </p>
                      );
                    }
                    const fee = Number(selected.proposedFee);
                    const advance = Number.isFinite(fee)
                      ? Math.round((fee * 0.15 + Number.EPSILON) * 100) / 100
                      : null;
                    return (
                      <>
                        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                          <div>
                            <dt className="text-muted-foreground">
                              Selected quotation
                            </dt>
                            <dd className="mt-1 font-semibold">
                              BDT {fee.toFixed(2)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-muted-foreground">
                              Advance (15%)
                            </dt>
                            <dd className="mt-1 font-semibold">
                              {advance === null
                                ? "Unavailable"
                                : `BDT ${advance.toFixed(2)}`}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-muted-foreground">
                              Minimum advance
                            </dt>
                            <dd className="mt-1 font-semibold">BDT 10.00</dd>
                          </div>
                        </dl>
                        <p className="mt-3 text-xs text-muted-foreground">
                          The backend calculates and confirms the final amount.
                          An advance below BDT 10 cannot be processed.
                        </p>
                        {paymentError ? (
                          <p
                            className="mt-3 text-sm text-destructive"
                            role="alert"
                          >
                            {paymentError}
                          </p>
                        ) : null}
                        <Button
                          className="mt-4"
                          onClick={() => setConfirmingPayment(true)}
                          disabled={
                            createPayment.isPending ||
                            advance === null ||
                            advance < 10
                          }
                        >
                          <ExternalLink className="size-4" aria-hidden="true" />
                          {createPayment.isPending
                            ? "Preparing secure checkout..."
                            : "Continue to payment"}
                        </Button>
                        <FoundationDialog
                          open={confirmingPayment}
                          onOpenChange={setConfirmingPayment}
                          title="Continue to secure payment?"
                          description="The backend will create a payment session using the selected quotation and confirm the final advance amount."
                          footer={
                            <>
                              <Button
                                variant="outline"
                                onClick={() => setConfirmingPayment(false)}
                                disabled={createPayment.isPending}
                              >
                                Go back
                              </Button>
                              <Button
                                onClick={() => void startPayment()}
                                disabled={createPayment.isPending}
                              >
                                {createPayment.isPending
                                  ? "Preparing checkout..."
                                  : "Continue"}
                              </Button>
                            </>
                          }
                        >
                          <p className="text-sm text-muted-foreground">
                            Display estimate: BDT{" "}
                            {advance?.toFixed(2) ?? "unavailable"}. This
                            estimate is not a payment confirmation.
                          </p>
                        </FoundationDialog>
                      </>
                    );
                  })()}
                </section>
              ) : null}
            </>
          )}
        </div>

        <EditDialog
          open={editing}
          onOpenChange={setEditing}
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
                <FormField label="Title" htmlFor="detail-edit-title">
                  <Input
                    id="detail-edit-title"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="division">
              {(field) => (
                <FormField label="Division" htmlFor="detail-edit-division">
                  <Input
                    id="detail-edit-division"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="city">
              {(field) => (
                <FormField label="City" htmlFor="detail-edit-city">
                  <Input
                    id="detail-edit-city"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="postalCode">
              {(field) => (
                <FormField label="Postal code" htmlFor="detail-edit-postal">
                  <Input
                    id="detail-edit-postal"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                </FormField>
              )}
            </form.Field>
            <form.Field name="phone">
              {(field) => (
                <FormField label="Phone" htmlFor="detail-edit-phone">
                  <Input
                    id="detail-edit-phone"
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
                  htmlFor="detail-edit-description"
                >
                  <Textarea
                    id="detail-edit-description"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    rows={5}
                  />
                </FormField>
              )}
            </form.Field>
          </div>
        </EditDialog>

        <FoundationDialog
          open={declining}
          onOpenChange={setDeclining}
          title="Decline this work request?"
          description="The request moves to CITIZEN_DECLINED and every open quotation is closed. This cannot be undone."
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => setDeclining(false)}
                disabled={declineMutation.isPending}
              >
                Keep request
              </Button>
              <Button
                variant="destructive"
                disabled={declineMutation.isPending}
                onClick={() =>
                  declineMutation.mutate(undefined, {
                    onSuccess: () => {
                      toast.success("Work request declined.");
                      setDeclining(false);
                    },
                    onError: (error) => {
                      toast.error(
                        error instanceof Error
                          ? error.message
                          : "Could not decline the request.",
                      );
                      setDeclining(false);
                    },
                  })
                }
              >
                {declineMutation.isPending ? "Declining..." : "Decline request"}
              </Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">
            If a payment window is still open at the gateway, finish or cancel
            it first.
          </p>
        </FoundationDialog>

        <FoundationDialog
          open={selectedQuotationId !== null}
          onOpenChange={(open) => {
            if (!open) setSelectedQuotationId(null);
          }}
          title="Confirm quotation selection"
          description="Selection is final. The work request will move to CITIZEN_ACCEPTED and other pending or approved quotations will be rejected."
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => setSelectedQuotationId(null)}
                disabled={selectQuotation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={() => void confirmSelection()}
                disabled={selectQuotation.isPending}
              >
                {selectQuotation.isPending
                  ? "Selecting..."
                  : "Confirm selection"}
              </Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">
            Confirm only after comparing the approved quotation and Staff
            proposal.
          </p>
        </FoundationDialog>

        {request ? (
          <DeleteConfirmationDialog
            open={deleting}
            onOpenChange={setDeleting}
            recordName={request.title}
            onConfirm={() => void confirmDelete()}
            pending={deleteMutation.isPending}
          />
        ) : null}
      </DashboardShell>
    </AuthGuard>
  );
}

function DetailItem({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm text-foreground">{value || "Not provided"}</p>
    </div>
  );
}
