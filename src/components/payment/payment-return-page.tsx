"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { usePayment } from "@/hooks/use-payment";
import { paymentRequiresReview } from "@/types/payment";
import { readRetainedPaymentId } from "@/utils/payment-session";

type PaymentReturnKind = "success" | "failed" | "cancelled" | "under-review";

const content: Record<PaymentReturnKind, { heading: string; note: string }> = {
  success: {
    heading: "Checking payment confirmation",
    note: "We are checking the saved payment with NagarLink. The route alone does not confirm payment.",
  },
  failed: {
    heading: "Checking payment status",
    note: "We are checking the saved payment with NagarLink. Its saved status is authoritative.",
  },
  cancelled: {
    heading: "Checking payment status",
    note: "We are checking the saved payment with NagarLink. Its saved status is authoritative.",
  },
  "under-review": {
    heading: "Checking review status",
    note: "Only the saved backend payment can confirm whether Manager or Admin review is required.",
  },
};

export function PaymentReturnPage({ kind }: { kind: PaymentReturnKind }) {
  const item = content[kind];
  const [paymentId, setPaymentId] = useState("");
  const [storageChecked, setStorageChecked] = useState(false);
  const [invalidStoredId, setInvalidStoredId] = useState(false);
  useEffect(() => {
    const retained = readRetainedPaymentId();
    setPaymentId(retained.id ?? "");
    setInvalidStoredId(retained.invalid);
    setStorageChecked(true);
  }, []);
  const query = usePayment(paymentId);
  const payment = query.data?.data;
  const reviewRequired =
    payment?.status === "PENDING" &&
    paymentRequiresReview(payment.gatewayResponse);
  const amount = Number(payment?.amount);
  const amountAvailable =
    payment?.amount !== undefined && Number.isFinite(amount);
  const requestId = payment?.request?.id ?? payment?.requestId;
  const heading = reviewRequired
    ? "Payment under review"
    : payment?.status === "PAID"
      ? "Payment successful"
      : payment?.status === "FAILED"
        ? "Payment failed"
        : payment?.status === "REFUNDED"
          ? "Payment refunded"
          : payment?.status === "PENDING"
            ? "Payment confirmation pending"
            : item.heading;

  return (
    <div>
      <p className="text-sm font-semibold text-primary">Payment status</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">
        {heading}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {item.note}
      </p>
      {!storageChecked ? (
        <div className="mt-4">
          <LoadingState label="Restoring payment details..." />
        </div>
      ) : !paymentId ? (
        <div
          className="mt-4 rounded-md border border-warning/20 bg-warning/5 p-3 text-sm"
          role="alert"
        >
          {invalidStoredId
            ? "The saved payment reference is invalid or unavailable in this browser tab."
            : "No payment reference was retained in this browser tab, so payment details cannot be retrieved."}
        </div>
      ) : query.isLoading ? (
        <div className="mt-4">
          <LoadingState label="Checking the saved payment with NagarLink..." />
        </div>
      ) : query.isError ? (
        <div className="mt-4">
          <ErrorState
            title="Could not verify payment details"
            description={query.error.message}
            onRetry={() => void query.refetch()}
          />
        </div>
      ) : payment ? (
        <section
          className="mt-4 rounded-md border border-border bg-surface p-4"
          aria-live="polite"
        >
          <p className="text-sm font-semibold">
            Backend payment status:{" "}
            {reviewRequired ? "PENDING — awaiting review" : payment.status}
          </p>
          {amountAvailable ? (
            <p className="mt-2 text-sm">Amount: BDT {amount.toFixed(2)}</p>
          ) : null}
          {payment.request?.title ? (
            <p className="mt-1 text-sm">Request: {payment.request.title}</p>
          ) : null}
          {reviewRequired ? (
            <p className="mt-2 text-sm text-warning">
              The backend marked this pending payment for Manager/Admin review.
            </p>
          ) : payment.status === "PENDING" ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Payment confirmation is pending. Refresh to check again; this page
              will not treat the return route as proof.
            </p>
          ) : payment.status === "PAID" ? (
            <p className="mt-2 text-sm text-success">
              The backend confirms this payment is paid.
            </p>
          ) : payment.status === "FAILED" ? (
            <p className="mt-2 text-sm text-destructive">
              The backend records this payment as failed.
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              The backend reports this payment as refunded.
            </p>
          )}
          {payment.status === "PENDING" ? (
            <Button
              className="mt-3"
              variant="outline"
              onClick={() => void query.refetch()}
              disabled={query.isFetching}
            >
              {query.isFetching ? "Refreshing..." : "Refresh payment status"}
            </Button>
          ) : null}
          {requestId ? (
            <Link
              className="mt-3 block text-sm font-medium text-primary hover:underline"
              href={`/dashboard/citizen/requests/${encodeURIComponent(requestId)}`}
            >
              Return to this work request
            </Link>
          ) : null}
        </section>
      ) : (
        <output className="mt-4 rounded-md border border-warning/20 bg-warning/5 p-3 text-sm">
          The backend did not return a payment record for the retained
          reference.
        </output>
      )}
      {!requestId ? (
        <Link
          className="mt-5 inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium text-foreground hover:bg-muted"
          href="/dashboard/citizen/requests"
        >
          Return to my requests
        </Link>
      ) : null}
    </div>
  );
}
