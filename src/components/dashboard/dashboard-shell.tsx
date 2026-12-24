"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { LogOut, Menu, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLogoutMutation } from "@/hooks/use-auth";
import { useDashboardSummary } from "@/hooks/use-stats";
import { listAssignments } from "@/api/phase9.api";
import {
  listAllQuotations,
  listManagedInvitations,
  listMyQuotations,
  listStaffInvitations,
} from "@/api/phase7.api";
import { listWorkRequests } from "@/api/work-request.api";
import { useAuth } from "@/providers/auth-provider";
import type { DashboardNavigationItem } from "@/types/dashboard";
import { cn } from "@/utils/cn";

export function DashboardShell({
  title,
  roleLabel,
  navigation,
  children,
}: {
  title: string;
  roleLabel: string;
  navigation: DashboardNavigationItem[];
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const dashboardSummary = useDashboardSummary();
  const requestList = useQuery({
    queryKey: ["navigation-counts", "work-requests", user?.id],
    queryFn: () =>
      listWorkRequests({ page: 1, limit: 100, sortBy: "updatedAt", sortOrder: "desc" }),
    enabled: Boolean(user && ["CITIZEN", "MANAGER", "ADMIN"].includes(user.role)),
    refetchInterval: 30_000,
  });
  const assignmentList = useQuery({
    queryKey: ["navigation-counts", "assignments", user?.id],
    queryFn: listAssignments,
    enabled: Boolean(user),
    refetchInterval: 30_000,
  });
  const pendingInvitations = useQuery({
    queryKey: ["navigation-counts", "invitations", user?.id],
    queryFn: async () => {
      if (user?.role === "STAFF") {
        const result = await listStaffInvitations({ page: 1, limit: 100 });
        return result.data.filter((invitation) => invitation.status === "REQUESTED").length;
      }
      const result = await listManagedInvitations({ page: 1, limit: 100 });
      return result.data.filter((invitation) => invitation.status === "REQUESTED").length;
    },
    enabled: Boolean(user && ["STAFF", "MANAGER", "ADMIN"].includes(user.role)),
    refetchInterval: 30_000,
  });
  const pendingQuotations = useQuery({
    queryKey: ["navigation-counts", "quotations", user?.id],
    queryFn: async () => {
      if (user?.role === "STAFF") {
        const result = await listMyQuotations({ page: 1, limit: 100 });
        return result.data.filter((quotation) => quotation.status === "PENDING").length;
      }
      const result = await listAllQuotations({ page: 1, limit: 100 });
      return result.data.data.filter((quotation) => quotation.status === "PENDING").length;
    },
    enabled: Boolean(user && ["STAFF", "MANAGER", "ADMIN"].includes(user.role)),
    refetchInterval: 30_000,
  });
  const logoutMutation = useLogoutMutation();
  const router = useRouter();
  const summary = dashboardSummary.data?.data;
  const assignedRequestIds = new Set(
    (assignmentList.data?.data ?? [])
      .map((assignment) => assignment.requestId ?? assignment.request?.id)
      .filter((id): id is string => Boolean(id)),
  );
  const countFor = (item: DashboardNavigationItem) => {
    if (item.kind !== "dashboard") return undefined;
    const label = item.label.toLowerCase();
    if (label.includes("work request")) {
      if (requestList.data) {
        return requestList.data.data.filter(
          (request) =>
            !["ASSIGNED", "COMPLETED", "REJECTED", "CITIZEN_DECLINED"].includes(request.status) &&
            !assignedRequestIds.has(request.id),
        ).length;
      }
      return summary?.requestsByStatus?.PENDING ?? 0;
    }
    if (label === "invitations") {
      return pendingInvitations.data ?? summary?.invitationsByStatus?.REQUESTED ?? 0;
    }
    if (label === "quotations") {
      return pendingQuotations.data ?? summary?.quotationsByStatus?.PENDING ?? 0;
    }
    if (label === "assignments") {
      if (assignmentList.data) {
        return assignmentList.data.data.filter(
          (assignment) =>
            assignment.status === "ONGOING" ||
            assignment.status === "COMPLETION_SUBMITTED",
        ).length;
      }
      return (summary?.assignmentsByStatus?.ONGOING ?? 0) +
        (summary?.assignmentsByStatus?.COMPLETION_SUBMITTED ?? 0);
    }
    if (label === "applications") {
      return summary?.pendingStaffApplications ?? 0;
    }
    if (label === "feedback" && user?.role === "CITIZEN") {
      return summary?.awaitingFeedback ?? 0;
    }
    return undefined;
  };
  const navigationWithCounts = navigation.map((item) => ({
    ...item,
    count: countFor(item),
  }));

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("Signed out.");
        router.replace("/login");
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Could not sign out.",
        );
      },
    });
  };

  return (
    <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
      <div className="min-h-dvh bg-canvas">
        <aside
          className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-surface lg:block"
          aria-label={`${roleLabel} dashboard sidebar`}
        >
          <DashboardSidebar
            navigation={navigationWithCounts}
            roleLabel={roleLabel}
            id="dashboard-navigation-desktop"
          />
        </aside>

        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-ink/45 lg:hidden" />
          <Dialog.Viewport className="fixed inset-0 z-50 flex lg:hidden">
            <Dialog.Popup className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-xl outline-none">
              <div className="flex h-14 items-center justify-between border-b border-border px-4">
                <Dialog.Title className="text-sm font-semibold text-foreground">
                  Dashboard navigation
                </Dialog.Title>
                <Dialog.Close
                  className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                  aria-label="Close dashboard navigation"
                >
                  <X className="size-5" />
                </Dialog.Close>
              </div>
              <DashboardSidebar
                navigation={navigationWithCounts}
                roleLabel={roleLabel}
                id="dashboard-navigation-mobile"
                onNavigate={() => setMobileOpen(false)}
              />
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 px-3 backdrop-blur sm:px-5 lg:px-7">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <Dialog.Trigger
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
                aria-label="Open dashboard navigation"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Dialog.Trigger>
              <nav aria-label="Breadcrumb" className="min-w-0">
                <ol className="flex min-w-0 items-center gap-2 text-sm">
                  <li className="hidden shrink-0 text-muted-foreground sm:block">
                    Dashboard
                  </li>
                  <li
                    className="hidden text-muted-foreground sm:block"
                    aria-hidden="true"
                  >
                    /
                  </li>
                  <li
                    className="truncate font-semibold text-foreground"
                    aria-current="page"
                  >
                    {title}
                  </li>
                </ol>
              </nav>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {user && (user.role === "CITIZEN" || user.role === "STAFF") ? (
                <NotificationBell role={user.role} userId={user.id} />
              ) : null}
              {user ? (
                <div
                  className="flex min-w-0 items-center gap-2"
                  title={`${user.name}, ${roleLabel}`}
                >
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
                    aria-hidden="true"
                  >
                    {user.name
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part.charAt(0))
                      .join("")
                      .toUpperCase()}
                  </span>
                  <div className="hidden min-w-0 md:block">
                    <p className="max-w-40 truncate text-xs font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="max-w-40 truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <Badge className="hidden sm:inline-flex">{roleLabel}</Badge>
                </div>
              ) : null}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {logoutMutation.isPending ? "Signing out..." : "Logout"}
                </span>
                <span className="sr-only sm:hidden">
                  {logoutMutation.isPending ? "Signing out..." : "Logout"}
                </span>
              </Button>
            </div>
          </header>
          <main
            className={cn("min-w-0 p-4 sm:p-6 lg:p-8")}
            id="dashboard-content"
          >
            {children}
          </main>
        </div>
      </div>
    </Dialog.Root>
  );
}
