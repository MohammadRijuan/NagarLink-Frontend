"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QuotationForm } from "@/features/quotations/components/quotation-form";
import { ApiError } from "@/lib/api/errors";
import {
  useInvitation,
  useRespondToInvitation,
} from "../hooks/use-invitations";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "This action could not be completed. Please try again.";
}

export function InvitationDetail({ id }: { id: string }) {
  const invitationQuery = useInvitation(id);
  const respond = useRespondToInvitation(id);
  const [error, setError] = useState<string | null>(null);

  if (invitationQuery.isPending) {
    return <p className="text-sm text-foreground-secondary">Loading…</p>;
  }

  if (invitationQuery.isError) {
    return (
      <p className="text-sm text-danger">
        {errorMessage(invitationQuery.error)}
      </p>
    );
  }

  const invitation = invitationQuery.data;

  return (
    <div className="space-y-6">
      <section className="border border-border bg-surface p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          {invitation.request.department.name}
        </p>
        <h1 className="mt-2 font-display text-3xl tracking-tight text-foreground">
          {invitation.request.title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-foreground-secondary">
          {invitation.request.description}
        </p>
        <dl className="mt-4 grid grid-cols-1 gap-2 text-sm text-foreground-secondary sm:grid-cols-2">
          <div>
            <dt className="font-medium text-foreground">Location</dt>
            <dd>
              {invitation.request.address}, {invitation.request.city},{" "}
              {invitation.request.division} {invitation.request.postalCode}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-foreground">Citizen</dt>
            <dd>{invitation.request.citizen.name}</dd>
          </div>
        </dl>
      </section>

      {invitation.status === "REQUESTED" && (
        <section className="space-y-3 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">
            Respond to this invitation
          </h2>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={respond.isPending}
              onClick={() => {
                setError(null);
                respond.mutate(
                  { status: "ACCEPTED" },
                  {
                    onSuccess: () =>
                      toast.success(
                        "Invitation accepted. You can submit a quotation now.",
                      ),
                    onError: (err) => {
                      setError(errorMessage(err));
                      toast.error(errorMessage(err));
                    },
                  },
                );
              }}
            >
              Accept invitation
            </Button>
            <Button
              disabled={respond.isPending}
              onClick={() => {
                setError(null);
                respond.mutate(
                  { status: "REJECTED" },
                  {
                    onSuccess: () => toast.success("Invitation declined."),
                    onError: (err) => {
                      setError(errorMessage(err));
                      toast.error(errorMessage(err));
                    },
                  },
                );
              }}
              variant="secondary"
            >
              Decline
            </Button>
          </div>
        </section>
      )}

      {invitation.status === "ACCEPTED" && (
        <section className="space-y-4 border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">
            Submit your quotation
          </h2>
          <p className="text-sm text-foreground-secondary">
            You have accepted this invitation. Submit your proposed fee for the
            citizen to review.
          </p>
          <QuotationForm requestId={invitation.request.id} />
        </section>
      )}

      {invitation.status === "REJECTED" && (
        <p className="border border-border bg-surface p-4 text-sm text-foreground-secondary">
          You declined this invitation.
        </p>
      )}
    </div>
  );
}
