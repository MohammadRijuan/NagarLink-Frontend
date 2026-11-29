"use client";

import Link from "next/link";
import { useMyAssignments } from "../hooks/use-assignments";
import type { AssignmentStatus } from "../types/assignment";

const statusStyles: Record<AssignmentStatus, string> = {
  ONGOING: "bg-amber/10 text-amber",
  COMPLETION_SUBMITTED: "bg-primary-soft text-primary",
  COMPLETED: "bg-success/10 text-success",
  CANCELLED: "bg-danger/10 text-danger",
};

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

  return (
    <ul className="space-y-3">
      {assignmentsQuery.data.map((assignment) => (
        <li
          className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-5"
          key={assignment.id}
        >
          <div className="min-w-0">
            <p className="font-semibold text-foreground">
              {assignment.request.title}
            </p>
            <p className="text-sm text-foreground-secondary">
              {assignment.request.city}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[assignment.status]}`}
            >
              {assignment.status.replace("_", " ").toLowerCase()}
            </span>
            <Link
              className="font-semibold text-primary underline-offset-4 hover:underline"
              href={`${basePath}?id=${assignment.id}`}
            >
              View
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
