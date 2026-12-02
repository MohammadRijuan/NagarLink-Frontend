"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { useAuth } from "@/providers/auth-provider";
import { getRoleDashboardPath } from "@/routes/role";
import type { UserRole } from "@/types/role";
import { hasRole } from "@/utils/permissions";

export function AuthGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: readonly UserRole[];
  children: ReactNode;
}) {
  const {
    isLoading,
    isAuthenticated,
    user,
    hasSessionCheckError,
    retrySessionCheck,
  } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !hasSessionCheckError && !isAuthenticated) {
      router.replace("/login");
    } else if (
      !isLoading &&
      !hasSessionCheckError &&
      !hasRole(user?.role, allowedRoles)
    ) {
      router.replace("/unauthorized");
    }
  }, [
    allowedRoles,
    hasSessionCheckError,
    isAuthenticated,
    isLoading,
    router,
    user?.role,
  ]);

  if (isLoading) {
    return <LoadingState label="Checking your session..." />;
  }
  if (hasSessionCheckError) {
    return (
      <ErrorState
        title="Your session could not be verified"
        description="Check your connection and try again. Your role is required to open this dashboard."
        onRetry={retrySessionCheck}
      />
    );
  }
  if (!isAuthenticated) {
    return <LoadingState label="Redirecting to sign in..." />;
  }
  if (!hasRole(user?.role, allowedRoles)) {
    return <LoadingState label="Checking dashboard access..." />;
  }
  return children;
}

export function roleRedirectPath(role: UserRole) {
  return getRoleDashboardPath(role);
}
