"use client";

import { useManagedInvitations } from "../hooks/use-invitations";
import type { InvitationStatus } from "../types/invitation";

const statusStyles: Record<InvitationStatus, string> = {
  REQUESTED: "bg-amber/10 text-amber",
  ACCEPTED: "bg-primary-soft text-primary",
  REJECTED: "bg-danger/10 text-danger",
};

export function ManagedInvitationsList() {
  const invitationsQuery = useManagedInvitations(1, 20);

  if (invitationsQuery.isPending) {
    return (
      <p className="text-sm text-foreground-secondary">Loading invitations…</p>
    );
  }

  if (invitationsQuery.isError) {
    return (
      <p className="text-sm text-danger">
        We could not load invitations. Please try again.
      </p>
    );
  }

  const invitations = invitationsQuery.data.data;

  if (invitations.length === 0) {
    return (
      <p className="text-sm text-foreground-secondary">
        No invitations have been sent yet.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {invitations.map((invitation) => (
        <li
          className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-4"
          key={invitation.id}
        >
          <div className="min-w-0">
            <p className="font-semibold text-foreground">
              {invitation.request.title}
            </p>
            <p className="text-sm text-foreground-secondary">
              Invited: {invitation.staff.name}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[invitation.status]}`}
          >
            {invitation.status.toLowerCase()}
          </span>
        </li>
      ))}
    </ul>
  );
}
