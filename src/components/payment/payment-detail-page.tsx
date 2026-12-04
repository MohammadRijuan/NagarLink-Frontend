"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError } from "@/api/client";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { FoundationDialog } from "@/components/ui/dialog";
import { useApprovePayment, usePayment } from "@/hooks/use-payment";
import { useAuth } from "@/providers/auth-provider";
import {
  getDashboardNavigation,
  getDashboardRoleConfig,
} from "@/routes/dashboard";
import { paymentRequiresReview } from "@/types/payment";
import type { UserRole } from "@/types/role";

const allowedRoles: UserRole[] = ["CITIZEN", "MANAGER", "ADMIN"];

function statusText(status: string, reviewRequired: boolean) {
  if (status === "PENDING" && reviewRequired)
    return "Pending Manager/Admin review";
  if (status === "PENDING") return "Pending confirmation";
  if (status === "PAID") return "Paid";
  if (status === "FAILED") return "Failed";
  if (status === "REFUNDED") return "Refunded";
  return status;
}

export function PaymentDetailPage({ id }: { id: string }) {
  const { user } = useAuth();
  const role = user?.role ?? "CITIZEN";
  const query = usePayment(id);
  const approve = useApprovePayment();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const payment = query.data?.data;
  const reviewRequired = paymentRequiresReview(payment?.gatewayResponse);
  const canApprove =
    (role === "ADMIN" || role === "MANAGER") &&
    payment?.status === "PENDING" &&
    reviewRequired;
  const paymentAmount = Number(payment?.amount);
  const hasPaymentAmount =
    payment?.amount !== undefined && Number.isFinite(paymentAmount);

  const confirmApproval = async () => {
    setError("");
    try {
      const response = await approve.mutateAsync(id);
      if (response.data.success !== true) {
        throw new Error("The backend did not confirm payment approval.");
      }
      await query.refetch();
      setConfirming(false);
      toast.success("Payment review approved.");
    } catch (cause) {
      const message =
        cause instanceof ApiClientError
          ? cause.message
          : cause instanceof Error
            ? cause.message
            : "Could not approve this payment.";
      setError(message);
      toast.error(message);
    }
  };

  const config = getDashboardRoleConfig(role);

  return (
    <AuthGuard allowedRoles={allowedRoles}>
      <DashboardShell
        title="Payment details"
        roleLabel={config.roleLabel}
        navigation={getDashboardNavigation(role)}
      >
        <div className="mx-auto max-w-3xl">
          <h1 className="font-heading text-2xl font-semibold">
            Payment details
          </h1>
          {query.isLoading ? (
            <div className="mt-5">
              <LoadingState label="Loading payment details..." />
            </div>
          ) : query.isError ? (
            <ErrorState
              title="Could not load payment details"
              description={query.error.message}
              onRetry={() => void query.refetch()}
            />
          ) : !payment ? (
            <p className="mt-5 rounded-md border border-border bg-surface p-4 text-sm">
              Payment details are unavailable.
            </p>
          ) : (
            <section className="mt-5 rounded-lg border border-border bg-surface p-5">
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Payment ID</dt>
                  <dd className="mt-1 break-all font-medium">{payment.id}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Request ID</dt>
                  <dd className="mt-1 break-all font-medium">
                    {payment.requestId ?? payment.request?.id ?? "Unavailable"}
                  </dd>
                </div>
                {hasPaymentAmount ? (
                  <div>
                    <dt className="text-muted-foreground">Amount</dt>
                    <dd className="mt-1 font-medium">
                      BDT {paymentAmount.toFixed(2)}
                    </dd>
                  </div>
                ) : null}
                {payment.createdAt ? (
                  <div>
                    <dt className="text-muted-foreground">Created</dt>
                    <dd className="mt-1 font-medium">
                      {new Date(payment.createdAt).toLocaleString("en-BD")}
                    </dd>
                  </div>
                ) : null}
                {payment.request?.title ? (
                  <div>
                    <dt className="text-muted-foreground">Work request</dt>
                    <dd className="mt-1 font-medium">
                      {payment.request.title}
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-muted-foreground">Backend status</dt>
                  <dd className="mt-1 font-medium">
                    {statusText(payment.status, reviewRequired)}
                  </dd>
                </div>
              </dl>
              {error ? (
                <p className="mt-4 text-sm text-destructive" role="alert">
                  {error}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  onClick={() => void query.refetch()}
                  disabled={query.isFetching}
                >
                  {query.isFetching ? "Refreshing..." : "Refresh status"}
                </Button>
                {canApprove ? (
                  <Button
                    onClick={() => setConfirming(true)}
                    disabled={approve.isPending}
                  >
                    Approve payment review
                  </Button>
                ) : null}
                {role === "CITIZEN" &&
                (payment.requestId || payment.request?.id) ? (
                  <Link
                    className="inline-flex h-10 items-center text-sm font-medium text-primary hover:underline"
                    href={`/dashboard/citizen/requests/${payment.requestId ?? payment.request?.id}`}
                  >
                    Return to request
                  </Link>
                ) : null}
              </div>
            </section>
          )}
        </div>
        <FoundationDialog
          open={confirming}
          onOpenChange={setConfirming}
          title="Approve this reviewed payment?"
          description="This confirms the backend review-required payment and may advance the request."
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => setConfirming(false)}
                disabled={approve.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={() => void confirmApproval()}
                disabled={approve.isPending}
              >
                {approve.isPending ? "Approving..." : "Confirm approval"}
              </Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">
            Payment status:{" "}
            {payment ? statusText(payment.status, reviewRequired) : "Loading"}
          </p>
        </FoundationDialog>
      </DashboardShell>
    </AuthGuard>
  );
}
