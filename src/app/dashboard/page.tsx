"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { roleRedirectPath } from "@/components/auth/auth-guard";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { useAuth } from "@/providers/auth-provider";

export default function DashboardRootPage() {
  const router = useRouter();
  const {
    isLoading,
    isAuthenticated,
    user,
    hasSessionCheckError,
    retrySessionCheck,
  } = useAuth();

  useEffect(() => {
    if (isLoading || hasSessionCheckError) return;
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (user) {
      router.replace(roleRedirectPath(user.role));
    }
  }, [hasSessionCheckError, isAuthenticated, isLoading, router, user]);

  if (hasSessionCheckError) {
    return (
      <ErrorState
        title="Your session could not be verified"
        description="Check your connection and try again. The dashboard needs your backend-verified role."
        onRetry={retrySessionCheck}
      />
    );
  }
  return <LoadingState label="Resolving dashboard..." />;
}
