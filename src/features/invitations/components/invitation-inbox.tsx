"use client";

import Link from "next/link";
import { useMyInvitations } from "../hooks/use-invitations";
import type { InvitationStatus } from "../types/invitation";

const statusStyles: Record<InvitationStatus, string> = {
  REQUESTED: "bg-amber/10 text-amber",
  ACCEPTED: "bg-primary-soft text-primary",
  REJECTED: "bg-danger/10 text-danger",
};

export function InvitationInbox() {
  const invitationsQuery = useMyInvitations(1, 20);

  if (invitationsQuery.isPending) {
    return (
      <p className="text-sm text-foreground-secondary">Loading invitations…</p>
    );
  }

  if (invitationsQuery.isError) {
    return (
      <p className="text-sm text-danger">
        We could not load your invitations. Please try again.
      </p>
    );
  }

  const invitations = invitationsQuery.data.data;

  if (invitations.length === 0) {
    return (
      <section className="border border-border bg-surface p-6">
        <h3 className="font-display text-2xl tracking-tight text-foreground">
          No invitations yet
        </h3>
        <p className="mt-2 text-sm text-foreground-secondary">
          When a manager invites you to a service request, it will appear here.
        </p>
      </section>
    );
  }

  return (
    <ul className="space-y-3">
      {invitations.map((invitation) => (
        <li
          className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-5"
          key={invitation.id}
        >
          <div className="min-w-0">
            <p className="font-semibold text-foreground">
              {invitation.request.title}
            </p>
            <p className="text-sm text-foreground-secondary">
              {invitation.request.department.name}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[invitation.status]}`}
            >
              {invitation.status.toLowerCase()}
            </span>
            <Link
              className="font-semibold text-primary underline-offset-4 hover:underline"
              href={`/staff/invitations/view?id=${invitation.id}`}
            >
              View
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
