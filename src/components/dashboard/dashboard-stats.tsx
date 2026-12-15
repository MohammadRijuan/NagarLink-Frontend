"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { useDashboardSummary } from "@/hooks/use-stats";
import type { DashboardSummary, StatusCounts } from "@/types/dashboard";

const sum = (counts: StatusCounts | undefined, ...keys: string[]) =>
  keys.reduce((total, key) => total + (counts?.[key] ?? 0), 0);

const total = (counts: StatusCounts | undefined) =>
  Object.values(counts ?? {}).reduce((a, b) => a + b, 0);

const bdt = (value: number | undefined) =>
  `BDT ${(value ?? 0).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;

type Card = { label: string; value: string | number; hint?: string };

function buildCards(summary: DashboardSummary): Card[] {
  switch (summary.role) {
    case "CITIZEN":
      return [
        { label: "My requests", value: total(summary.requestsByStatus) },
        {
          label: "Waiting for your decision",
          value: sum(summary.requestsByStatus, "REQUESTED", "CITIZEN_ACCEPTED"),
          hint: "Compare quotations or pay the advance",
        },
        {
          label: "Work in progress",
          value: sum(
            summary.assignmentsByStatus,
            "ONGOING",
            "COMPLETION_SUBMITTED",
          ),
        },
        { label: "Advance paid", value: bdt(summary.totalAdvancePaid) },
        {
          label: "Feedback to give",
          value: summary.awaitingFeedback ?? 0,
          hint: "Completed jobs without a review",
        },
      ];
    case "STAFF":
      return [
        {
          label: "New invitations",
          value: sum(summary.invitationsByStatus, "REQUESTED"),
          hint: "Accept or reject",
        },
        {
          label: "Quotations under review",
          value: sum(summary.quotationsByStatus, "PENDING"),
        },
        {
          label: "Active jobs",
          value: sum(
            summary.assignmentsByStatus,
            "ONGOING",
            "COMPLETION_SUBMITTED",
          ),
        },
        {
          label: "Completed jobs",
          value: sum(summary.assignmentsByStatus, "COMPLETED"),
        },
        {
          label: "Average rating",
          value: summary.averageRating ?? "—",
          hint: `${summary.feedbackCount ?? 0} review(s)`,
        },
      ];
    default: {
      const cards: Card[] = [
        {
          label: "New requests",
          value: sum(summary.requestsByStatus, "PENDING"),
          hint: "Waiting for staff invitations",
        },
        {
          label: "Quotations to review",
          value: sum(summary.quotationsByStatus, "PENDING"),
        },
        {
          label: "Completions to review",
          value: sum(summary.assignmentsByStatus, "COMPLETION_SUBMITTED"),
        },
        {
          label: "Payments under review",
          value: summary.paymentsUnderReview ?? 0,
        },
        {
          label: "Staff applications",
          value: summary.pendingStaffApplications ?? 0,
          hint: "Pending review",
        },
        { label: "Advance collected", value: bdt(summary.totalAdvancePaid) },
        { label: "Active staff", value: summary.activeStaff ?? 0 },
      ];
      if (summary.usersByRole) {
        cards.push({ label: "Registered users", value: total(summary.usersByRole) });
      }
      return cards;
    }
  }
}

function toChartData(counts: StatusCounts | undefined) {
  return Object.entries(counts ?? {}).map(([status, count]) => ({
    status: status.replaceAll("_", " ").toLowerCase(),
    count,
  }));
}

function StatusChart({
  title,
  counts,
}: {
  title: string;
  counts: StatusCounts | undefined;
}) {
  const data = toChartData(counts);
  return (
    <section className="rounded-2xl border border-border bg-surface p-5">
      <h3 className="font-heading text-base font-semibold text-foreground">
        {title}
      </h3>
      {data.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No records yet.</p>
      ) : (
        <div className="mt-4 h-64 w-full" role="img" aria-label={title}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ left: -16, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="status" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={60} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="var(--color-primary, #0f766e)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export function DashboardStats() {
  const query = useDashboardSummary();

  if (query.isLoading) {
    return <LoadingState label="Loading your dashboard" />;
  }

  if (query.isError || !query.data?.data) {
    return (
      <ErrorState
        title="Could not load dashboard numbers"
        description="Your workspace links still work. Try loading the summary again."
        onRetry={() => void query.refetch()}
      />
    );
  }

  const summary = query.data.data;
  const cards = buildCards(summary);
  const hasAny =
    total(summary.requestsByStatus) +
      total(summary.assignmentsByStatus) +
      total(summary.invitationsByStatus) +
      total(summary.quotationsByStatus) >
    0;

  if (!hasAny && summary.role !== "ADMIN" && summary.role !== "MANAGER") {
    return (
      <EmptyState
        title="Nothing to show yet"
        description="Your numbers and charts will appear here as soon as you have activity."
      />
    );
  }

  return (
    <div className="space-y-6">
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              {card.label}
            </dt>
            <dd className="mt-2 font-heading text-2xl font-semibold text-foreground">
              {card.value}
            </dd>
            {card.hint ? (
              <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
            ) : null}
          </div>
        ))}
      </dl>
      <div className="grid gap-4 lg:grid-cols-2">
        {summary.requestsByStatus ? (
          <StatusChart title="Requests by status" counts={summary.requestsByStatus} />
        ) : null}
        {summary.quotationsByStatus && summary.role === "STAFF" ? (
          <StatusChart title="My quotations" counts={summary.quotationsByStatus} />
        ) : null}
        {summary.assignmentsByStatus ? (
          <StatusChart title="Assignments by status" counts={summary.assignmentsByStatus} />
        ) : null}
        {summary.invitationsByStatus && summary.role === "STAFF" ? (
          <StatusChart title="My invitations" counts={summary.invitationsByStatus} />
        ) : null}
        {summary.quotationsByStatus && summary.role !== "STAFF" ? (
          <StatusChart title="Quotations by status" counts={summary.quotationsByStatus} />
        ) : null}
      </div>
    </div>
  );
}
