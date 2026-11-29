"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InviteStaffForm } from "@/features/invitations/components/invite-staff-form";
import { ApiError } from "@/lib/api/errors";
import {
  useRejectWorkRequest,
  useWorkRequest,
} from "../hooks/use-work-requests";
import { WorkRequestStatus } from "./work-request-list";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "This action could not be completed. Please try again.";
}

export function ManagerRequestDetail({ id }: { id: string }) {
  const requestQuery = useWorkRequest(id);
  const rejectRequest = useRejectWorkRequest(id);
  const [rejectionReason, setRejectionReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showReject, setShowReject] = useState(false);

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
            <p className="mt-1 text-sm text-foreground-secondary">
              Citizen: {request.citizen.name}
            </p>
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
        </dl>
      </section>

      {(request.status === "PENDING" || request.status === "REQUESTED") && (
        <section className="space-y-4 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">Invite staff</h2>
          <InviteStaffForm
            departmentId={request.department.id}
            invitedStaffIds={request.staffInvitations.map(
              (item) => item.staffId,
            )}
            requestId={request.id}
          />
        </section>
      )}

      {request.staffInvitations.length > 0 && (
        <section className="space-y-3 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">Invitations sent</h2>
          <ul className="space-y-2 text-sm text-foreground-secondary">
            {request.staffInvitations.map((invitation) => (
              <li key={invitation.id}>
                Status: {invitation.status.toLowerCase()}
              </li>
            ))}
          </ul>
        </section>
      )}

      {request.quotations.length > 0 && (
        <section className="space-y-3 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">Quotations</h2>
          <ul className="space-y-2 text-sm text-foreground-secondary">
            {request.quotations.map((quotation) => (
              <li key={quotation.id}>
                {quotation.proposedFee} — {quotation.status.toLowerCase()}
              </li>
            ))}
          </ul>
        </section>
      )}

      {request.status === "PENDING" && (
        <section className="space-y-3 border border-border bg-surface p-6">
          {!showReject ? (
            <Button onClick={() => setShowReject(true)} variant="secondary">
              Reject this request
            </Button>
          ) : (
            <div className="space-y-3">
              <label
                className="block text-sm font-medium text-foreground"
                htmlFor="rejection-reason"
              >
                Rejection reason
              </label>
              <textarea
                className="min-h-24 w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary"
                id="rejection-reason"
                onChange={(event) => setRejectionReason(event.target.value)}
                value={rejectionReason}
              />
              {error && <p className="text-sm text-danger">{error}</p>}
              <div className="flex gap-3">
                <Button
                  disabled={rejectRequest.isPending || !rejectionReason.trim()}
                  onClick={() => {
                    setError(null);
                    rejectRequest.mutate(rejectionReason, {
                      onError: (mutationError) =>
                        setError(errorMessage(mutationError)),
                    });
                  }}
                  variant="secondary"
                >
                  {rejectRequest.isPending ? "Rejecting…" : "Confirm rejection"}
                </Button>
                <Button onClick={() => setShowReject(false)} variant="quiet">
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
