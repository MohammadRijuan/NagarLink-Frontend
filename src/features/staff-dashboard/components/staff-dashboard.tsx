"use client";

import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { InvitationInbox } from "@/features/invitations/components/invitation-inbox";

export function StaffDashboard() {
  const userQuery = useCurrentUser();

  return (
    <div className="space-y-8">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Staff dashboard
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl">
          Welcome{userQuery.data?.name ? `, ${userQuery.data.name}` : ""}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-secondary">
          Respond to invitations, submit quotations, and manage your active
          assignments.
        </p>
      </section>

      <section className="border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl tracking-tight text-foreground">
            Invitations
          </h2>
          <Link
            className="font-semibold text-primary underline-offset-4 hover:underline"
            href="/staff/assignments"
          >
            View my assignments
          </Link>
        </div>
        <div className="mt-4">
          <InvitationInbox />
        </div>
      </section>
    </div>
  );
}
