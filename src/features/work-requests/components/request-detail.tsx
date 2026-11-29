"use client";

import Link from "next/link";
import { PaymentPanel } from "@/features/payments/components/payment-panel";
import { QuotationList } from "@/features/quotations/components/quotation-list";
import { ApiError } from "@/lib/api/errors";
import { useWorkRequest } from "../hooks/use-work-requests";
import { WorkRequestStatus } from "./work-request-list";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "This request could not be loaded. Please try again.";
}

export function RequestDetail({ id }: { id: string }) {
  const requestQuery = useWorkRequest(id);

  if (requestQuery.isPending) {
    return <p className="text-sm text-foreground-secondary">Loading…</p>;
  }

  if (requestQuery.isError) {
    return (
      <p className="text-sm text-danger">{errorMessage(requestQuery.error)}</p>
    );
  }

  const request = requestQuery.data;

  return (
    <div className="space-y-6">
      <section className="border border-border bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {request.department.name}
            </p>
            <h1 className="mt-2 font-display text-3xl tracking-tight text-foreground">
              {request.title}
            </h1>
          </div>
          <WorkRequestStatus status={request.status} />
        </div>
        <p className="mt-4 text-sm leading-6 text-foreground-secondary">
          {request.description}
        </p>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-foreground">Location</dt>
            <dd className="text-foreground-secondary">
              {request.address}, {request.city}, {request.division}{" "}
              {request.postalCode}
            </dd>
          </div>
          {request.approvedFee && (
            <div>
              <dt className="font-medium text-foreground">Approved fee</dt>
              <dd className="text-foreground-secondary">
                {request.approvedFee}
              </dd>
            </div>
          )}
        </dl>
        {request.status === "REJECTED" && request.rejectionReason && (
          <p className="mt-4 border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            Reason: {request.rejectionReason}
          </p>
        )}
      </section>

      {request.status === "REQUESTED" && (
        <section className="space-y-3 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">Quotations received</h2>
          <QuotationList
            canSelect
            quotations={request.quotations}
            requestId={request.id}
          />
        </section>
      )}

      {request.status === "CITIZEN_ACCEPTED" && (
        <PaymentPanel requestId={request.id} />
      )}

      {(request.status === "ADVANCE_PAID" ||
        request.status === "COMPLETED") && (
        <section className="space-y-2 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">Work in progress</h2>
          <p className="text-sm text-foreground-secondary">
            The advance has been paid and a staff member is assigned. Track
            progress and leave feedback from your assignments page.
          </p>
          <Link
            className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
            href="/citizen/assignments"
          >
            View my assignments
          </Link>
        </section>
      )}
    </div>
  );
}
