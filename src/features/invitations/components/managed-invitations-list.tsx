"use client";

import { toast } from "sonner";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { ApiError } from "@/lib/api/errors";
import {
  useCancelInvitation,
  useManagedInvitations,
} from "../hooks/use-invitations";
import type { InvitationStatus, ManagedInvitation } from "../types/invitation";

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

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "This action could not be completed. Please try again.";
}

function rowsFor(
  invitations: ManagedInvitation[],
  key: InvitationStatus | "all",
) {
  if (key === "all") return invitations;
  return invitations.filter((invitation) => invitation.status === key);
}

export function ManagedInvitationsList() {
  const invitationsQuery = useManagedInvitations(1, 100);
  const cancelInvitation = useCancelInvitation();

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
                  <TableHead>Invited staff</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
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
                      {invitation.staff.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[invitation.status]}>
                        {invitation.status.toLowerCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {invitation.status === "REQUESTED" && (
                        <Button
                          disabled={cancelInvitation.isPending}
                          onClick={() =>
                            cancelInvitation.mutate(invitation.id, {
                              onSuccess: () =>
                                toast.success("Invitation cancelled."),
                              onError: (error) =>
                                toast.error(errorMessage(error)),
                            })
                          }
                          variant="quiet"
                        >
                          Cancel
                        </Button>
                      )}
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
