"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import {
  useAllFeedback,
  useMyFeedback,
  useStaffFeedback,
} from "@/hooks/use-phase10";
import { useAuth } from "@/providers/auth-provider";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { Feedback } from "@/types/phase10";
import type { UserRole } from "@/types/role";

export function FeedbackPage({ userRole }: { userRole: UserRole }) {
  return (
    <AuthGuard allowedRoles={[userRole]}>
      <DashboardShell
        title="Feedback"
        roleLabel={
          userRole === "STAFF"
            ? "Service provider"
            : userRole[0] + userRole.slice(1).toLowerCase()
        }
        navigation={getDashboardNavigation(userRole)}
      >
        <FeedbackContent role={userRole} />
      </DashboardShell>
    </AuthGuard>
  );
}

function FeedbackContent({ role }: { role: UserRole }) {
  if (role === "CITIZEN") return <CitizenFeedback />;
  if (role === "STAFF") return <StaffFeedback />;
  return <ManagedFeedback />;
}

function CitizenFeedback() {
  const query = useMyFeedback();
  return (
    <FeedbackList
      title="My feedback"
      subtitle="Ratings and comments you have submitted for completed assignments."
      query={query}
    />
  );
}

function StaffFeedback() {
  const { user } = useAuth();
  const query = useStaffFeedback(user?.id ?? "");
  if (!user?.id)
    return (
      <div className="mx-auto max-w-6xl">
        <ErrorState
          title="Staff profile unavailable"
          description="Sign in again to load feedback for your provider profile."
        />
      </div>
    );
  return (
    <FeedbackList
      title="Feedback about your work"
      subtitle="Customer feedback associated with your provider profile."
      query={query}
    />
  );
}

function ManagedFeedback() {
  const query = useAllFeedback();
  return (
    <FeedbackList
      title="Platform feedback"
      subtitle="Feedback submitted for completed assignments."
      query={query}
    />
  );
}

type FeedbackQuery = ReturnType<typeof useMyFeedback>;

function FeedbackList({
  title,
  subtitle,
  query,
}: {
  title: string;
  subtitle: string;
  query: FeedbackQuery;
}) {
  const items = query.data?.data ?? [];
  return (
    <main className="mx-auto max-w-6xl">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
          Service quality
        </p>
        <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </header>
      <section
        className="mt-6 overflow-hidden rounded-lg border border-border bg-surface"
        aria-label={title}
      >
        {query.isLoading ? (
          <LoadingState label="Loading feedback..." />
        ) : query.isError ? (
          <ErrorState
            title="Could not load feedback"
            description={
              query.error instanceof Error ? query.error.message : undefined
            }
            onRetry={() => void query.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No feedback yet"
            description="Feedback will appear here after it is submitted for a completed assignment."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Assignment</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Comment</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {items.map((feedback) => (
                  <FeedbackRow key={feedback.id} feedback={feedback} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

function FeedbackRow({ feedback }: { feedback: Feedback }) {
  return (
    <tr className="border-t border-border align-top">
      <td className="min-w-44 px-4 py-3">
        {feedback.assignment?.request?.title ??
          `Assignment ${feedback.assignmentId.slice(0, 8)}`}
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        <span>
          <span aria-hidden="true">
            {"★".repeat(Math.max(0, Math.min(5, feedback.rating)))}
          </span>
          <span className="ml-1 text-muted-foreground">
            {feedback.rating}/5
          </span>
        </span>
      </td>
      <td className="min-w-56 max-w-sm px-4 py-3 text-muted-foreground">
        {feedback.comment || "No comment"}
      </td>
      <td className="px-4 py-3">
        {feedback.citizen?.name ??
          feedback.assignment?.citizen?.name ??
          "Not provided"}
      </td>
      <td className="px-4 py-3">
        {feedback.staff?.name ??
          feedback.assignment?.staff?.name ??
          "Not provided"}
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        {feedback.createdAt
          ? new Date(feedback.createdAt).toLocaleDateString("en-BD")
          : "Not available"}
      </td>
    </tr>
  );
}
