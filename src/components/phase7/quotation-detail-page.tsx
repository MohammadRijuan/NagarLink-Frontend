"use client";

import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { QuotationStatusBadge } from "@/components/phase7/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { useQuotation } from "@/hooks/use-phase7";
import { adminRoutes } from "@/routes/admin";
import { getDashboardNavigation } from "@/routes/dashboard";
import { managerRoutes } from "@/routes/manager";
import { staffRoutes } from "@/routes/staff";
import type { UserRole } from "@/types/role";

export function QuotationDetailPage({
  id,
  userRole,
}: {
  id: string;
  userRole: "STAFF" | "MANAGER" | "ADMIN";
}) {
  const query = useQuotation(id);
  const quotation = query.data?.data;
  const listHref =
    userRole === "STAFF"
      ? staffRoutes.quotations
      : userRole === "MANAGER"
        ? managerRoutes.quotations
        : adminRoutes.quotations;

  return (
    <AuthGuard allowedRoles={[userRole] as UserRole[]}>
      <DashboardShell
        title="Quotation details"
        roleLabel={
          userRole === "STAFF"
            ? "Service provider"
            : userRole === "MANAGER"
              ? "Manager"
              : "Administrator"
        }
        navigation={getDashboardNavigation(userRole)}
      >
        <div className="mx-auto max-w-4xl">
          <Link
            href={listHref}
            className="text-sm font-medium text-primary hover:underline"
          >
            Back to quotations
          </Link>
          {query.isLoading ? (
            <div className="mt-5">
              <LoadingState label="Loading quotation..." />
            </div>
          ) : query.isError ? (
            <div className="mt-5">
              <ErrorState
                title="Could not load quotation"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            </div>
          ) : !quotation ? (
            <div className="mt-5">
              <EmptyState title="Quotation not found" />
            </div>
          ) : (
            <article className="mt-5 rounded-xl border border-border bg-surface p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Work request
                  </p>
                  <h1 className="mt-1 font-heading text-2xl font-semibold">
                    {quotation.request?.title ?? "Work request"}
                  </h1>
                </div>
                <QuotationStatusBadge status={quotation.status} />
              </div>
              <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                {quotation.request?.description ??
                  "No request description provided."}
              </p>
              <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                <Detail
                  label="Proposed fee"
                  value={`BDT ${quotation.proposedFee}`}
                />
                <Detail label="Staff member" value={quotation.staff?.name} />
                <Detail
                  label="Location"
                  value={[quotation.request?.city, quotation.request?.division]
                    .filter(Boolean)
                    .join(", ")}
                />
                <Detail label="Address" value={quotation.request?.address} />
              </dl>
            </article>
          )}
        </div>
      </DashboardShell>
    </AuthGuard>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm">{value || "Not provided"}</dd>
    </div>
  );
}
