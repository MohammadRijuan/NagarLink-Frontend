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
import { useMyAssignments } from "../hooks/use-assignments";
import type { Assignment, AssignmentStatus } from "../types/assignment";

const STATUS_BADGE: Record<AssignmentStatus, BadgeVariant> = {
  ONGOING: "warning",
  COMPLETION_SUBMITTED: "primary",
  COMPLETED: "success",
  CANCELLED: "danger",
};

const TABS: { key: AssignmentStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ONGOING", label: "Ongoing" },
  { key: "COMPLETION_SUBMITTED", label: "Submitted for review" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

function rowsFor(assignments: Assignment[], key: AssignmentStatus | "all") {
  if (key === "all") return assignments;
  return assignments.filter((assignment) => assignment.status === key);
}

export function AssignmentList({ basePath }: { basePath: string }) {
  const assignmentsQuery = useMyAssignments();

  if (assignmentsQuery.isPending) {
    return (
      <p className="text-sm text-foreground-secondary">Loading assignments…</p>
    );
  }

  if (assignmentsQuery.isError) {
    return (
      <p className="text-sm text-danger">
        We could not load assignments. Please try again.
      </p>
    );
  }

  if (assignmentsQuery.data.length === 0) {
    return (
      <section className="border border-border bg-surface p-6">
        <h3 className="font-display text-2xl tracking-tight text-foreground">
          No assignments yet
        </h3>
        <p className="mt-2 text-sm text-foreground-secondary">
          Assignments appear here once an advance payment has been made for a
          selected quotation.
        </p>
      </section>
    );
  }

  const assignments = assignmentsQuery.data;

  return (
    <Tabs defaultValue="all">
      <TabsList aria-label="Filter assignments by status">
        {TABS.map((tab) => (
          <TabsTrigger key={tab.key} value={tab.key}>
            {tab.label} ({rowsFor(assignments, tab.key).length})
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map((tab) => {
        const rows = rowsFor(assignments, tab.key);
        return (
          <TabsPanel key={tab.key} value={tab.key}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">View</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableEmpty colSpan={4}>
                    No assignments in this group.
                  </TableEmpty>
                )}
                {rows.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-semibold">
                      {assignment.request.title}
                    </TableCell>
                    <TableCell className="text-foreground-secondary">
                      {assignment.request.city}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[assignment.status]}>
                        {assignment.status.replace("_", " ").toLowerCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Link
                        className="font-semibold text-primary underline-offset-4 hover:underline"
                        href={`${basePath}?id=${assignment.id}`}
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
