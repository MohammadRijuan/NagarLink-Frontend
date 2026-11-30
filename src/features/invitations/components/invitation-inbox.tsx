"use client";

import Link from "next/link";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@/components/ui/tabs";
import { useMyInvitations } from "../hooks/use-invitations";
import type { InvitationStatus, MyInvitation } from "../types/invitation";

const STATUS_BADGE: Record<InvitationStatus, BadgeVariant> = {
  REQUESTED: "warning",
  ACCEPTED: "primary",
  REJECTED: "danger",
};

const TABS: { key: InvitationStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "REQUESTED", label: "Pending" },
  { key: "ACCEPTED", label: "Accepted" },
  { key: "REJECTED", label: "Declined" },
];

function rowsFor(invitations: MyInvitation[], key: InvitationStatus | "all") {
  if (key === "all") return invitations;
  return invitations.filter((invitation) => invitation.status === key);
}

export function InvitationInbox() {
  const invitationsQuery = useMyInvitations(1, 100);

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
    <Tabs defaultValue="all">
      <TabsList aria-label="Filter invitations by status">
        {TABS.map((tab) => (
          <TabsTrigger key={tab.key} value={tab.key}>
            {tab.label} ({rowsFor(invitations, tab.key).length})
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map((tab) => {
        const rows = rowsFor(invitations, tab.key);
        return (
          <TabsPanel key={tab.key} value={tab.key}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">View</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableEmpty colSpan={4}>
                    No invitations in this group.
                  </TableEmpty>
                )}
                {rows.map((invitation) => (
                  <TableRow key={invitation.id}>
                    <TableCell className="font-semibold">
                      {invitation.request.title}
                    </TableCell>
                    <TableCell className="text-foreground-secondary">
                      {invitation.request.department.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[invitation.status]}>
                        {invitation.status.toLowerCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Link
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                        href={`/staff/invitations/view?id=${invitation.id}`}
                      >
                        View
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsPanel>
        );
      })}
    </Tabs>
  );
}
