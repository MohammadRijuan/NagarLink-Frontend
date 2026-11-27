"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
  getVerifiedCurrentUser,
  useCurrentUser,
} from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import { getDashboardRoleForPath, hasRole } from "@/lib/auth/roles";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";
import { RoleDashboardPlaceholder } from "./role-dashboard-placeholder";

function DashboardContentSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading dashboard"
      className="min-h-[36rem] space-y-8"
    >
      <section className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded bg-surface-muted" />
        <div className="h-10 w-2/3 max-w-lg animate-pulse rounded bg-surface-muted" />
        <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-surface-muted" />
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((item) => (
          <div
            className="h-32 animate-pulse border border-border bg-surface"
            key={item}
          />
        ))}
      </section>
      <section className="space-y-3">
        <div className="h-8 w-64 animate-pulse rounded bg-surface-muted" />
        {[0, 1, 2].map((item) => (
          <div
            className="h-24 animate-pulse border border-border bg-surface"
            key={item}
          />
        ))}
      </section>
    </section>
  );
}

function DashboardContentMessage({
  action,
  description,
  title,
}: {
  action?: ReactNode;
  description: string;
  title: string;
}) {
  return (
    <div className="grid min-h-[36rem] place-items-center py-10">
      <section
        aria-live="polite"
        className="w-full max-w-lg border border-border bg-surface p-6 sm:p-8"
      >
        <h1 className="font-display text-3xl tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-foreground-secondary">
          {description}
        </p>
        {action && <div className="mt-6">{action}</div>}
      </section>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const sessionQuery = useCurrentUser();
  const requiredRole = getDashboardRoleForPath(pathname);
  const user = getVerifiedCurrentUser(sessionQuery);
  const isUnauthorized =
    sessionQuery.isError &&
    sessionQuery.error instanceof ApiError &&
    sessionQuery.error.statusCode === 401;
  const isForbidden =
    sessionQuery.isError &&
    sessionQuery.error instanceof ApiError &&
    sessionQuery.error.statusCode === 403;

  useEffect(() => {
    if (isUnauthorized) {
      router.replace("/login");
    }
  }, [isUnauthorized, router]);

  let content: ReactNode;

  if (sessionQuery.isPending || (sessionQuery.isSuccess && !user)) {
    content = <DashboardContentSkeleton />;
  } else if (sessionQuery.isError) {
    if (isUnauthorized) {
      content = (
        <DashboardContentMessage
          description="Your session is no longer valid. Redirecting to sign in."
          title="Sign in required"
        />
      );
    } else if (isForbidden) {
      content = (
        <DashboardContentMessage
          description="Your account cannot access this area."
          title="Access unavailable"
        />
      );
    } else {
      content = (
        <DashboardContentMessage
          action={
            <Button
              disabled={sessionQuery.isFetching}
              onClick={() => void sessionQuery.refetch()}
              variant="secondary"
            >
              {sessionQuery.isFetching ? "Retrying…" : "Try again"}
            </Button>
          }
          description="We could not confirm your session. Your dashboard data remains hidden until verification succeeds."
          title="Session check unavailable"
        />
      );
    }
  } else if (!user) {
    content = (
      <DashboardContentMessage
        description="We could not confirm your session. Please try again."
        title="Session check unavailable"
        action={
          <Button
            disabled={sessionQuery.isFetching}
            onClick={() => void sessionQuery.refetch()}
            variant="secondary"
          >
            {sessionQuery.isFetching ? "Retrying…" : "Try again"}
          </Button>
        }
      />
    );
  } else if (!requiredRole) {
    content = (
      <DashboardContentMessage
        description="This dashboard route is not available."
        title="Page not found"
      />
    );
  } else if (!hasRole(user.role, [requiredRole])) {
    content = (
      <DashboardContentMessage
        description="Your account does not have permission to view this dashboard."
        title="Access denied"
      />
    );
  } else if (user.role !== "CITIZEN") {
    content = <RoleDashboardPlaceholder userRole={user.role} />;
  } else {
    content = children;
  }

  return (
    <SidebarProvider>
      <DashboardSidebar role={user?.role} user={user} />
      <SidebarInset>
        <DashboardHeader />
        <main
          className="page-shell w-full flex-1 py-6 sm:py-9"
          id="dashboard-main"
        >
          {content}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
