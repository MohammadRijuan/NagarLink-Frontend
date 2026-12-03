"use client";

import Link from "next/link";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { InvitationStatusBadge } from "@/components/phase7/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import {
  useRespondStaffInvitation,
  useStaffInvitation,
} from "@/hooks/use-phase7";
import { adminRoutes } from "@/routes/admin";
import { getDashboardNavigation } from "@/routes/dashboard";
import { managerRoutes } from "@/routes/manager";
import { staffRoutes } from "@/routes/staff";
import type { UserRole } from "@/types/role";

export function InvitationDetailPage({
  id,
  userRole,
}: {
  id: string;
  userRole: "STAFF" | "MANAGER" | "ADMIN";
}) {
  const query = useStaffInvitation(id);
  const respond = useRespondStaffInvitation();
  const invitation = query.data?.data;
  const listHref =
    userRole === "STAFF"
      ? staffRoutes.invitations
      : userRole === "MANAGER"
        ? managerRoutes.invitations
        : adminRoutes.invitations;
  const respondToInvitation = async (status: "ACCEPTED" | "REJECTED") => {
    try {
      await respond.mutateAsync({ id, payload: { status } });
      toast.success(
        status === "ACCEPTED" ? "Invitation accepted." : "Invitation rejected.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not respond to the invitation.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={[userRole] as UserRole[]}>
      <DashboardShell
        title="Invitation details"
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
            Back to invitations
          </Link>
          {query.isLoading ? (
            <div className="mt-5">
              <LoadingState label="Loading invitation..." />
            </div>
          ) : query.isError ? (
            <div className="mt-5">
              <ErrorState
                title="Could not load invitation"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            </div>
          ) : !invitation ? (
            <div className="mt-5">
              <EmptyState title="Invitation not found" />
            </div>
          ) : (
            <article className="mt-5 rounded-xl border border-border bg-surface p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Staff invitation
                  </p>
                  <h1 className="mt-1 font-heading text-2xl font-semibold">
                    {invitation.request?.title ?? "Work request"}
                  </h1>
                </div>
                <InvitationStatusBadge status={invitation.status} />
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                {invitation.request?.description ??
                  "No request description provided."}
              </p>
              <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                <Detail
                  label="Department"
                  value={invitation.request?.department?.name}
                />
                <Detail
                  label="Location"
                  value={[
                    invitation.request?.city,
                    invitation.request?.division,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                />
                <Detail label="Staff member" value={invitation.staff?.name} />
                <Detail
                  label="Staff division"
                  value={invitation.staff?.division}
                />
                <Detail
                  label="Staff city / district"
                  value={invitation.staff?.district}
                />
                <Detail
                  label="Staff address"
                  value={invitation.staff?.address}
                />
                <Detail label="Response note" value={invitation.responseNote} />
              </dl>
              {userRole === "STAFF" && invitation.status === "REQUESTED" ? (
                <div className="mt-6 flex justify-end gap-2">
                  <Button
                    variant="outline"
                    disabled={respond.isPending}
                    onClick={() => void respondToInvitation("REJECTED")}
                  >
                    Reject invitation
                  </Button>
                  <Button
                    disabled={respond.isPending}
                    onClick={() => void respondToInvitation("ACCEPTED")}
                  >
                    Accept invitation
                  </Button>
                </div>
              ) : null}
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
