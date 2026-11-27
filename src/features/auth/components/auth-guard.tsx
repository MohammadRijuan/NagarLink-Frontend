"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { hasRole, type UserRole } from "@/lib/auth/roles";
import { queryKeys } from "@/lib/query/query-keys";
import { useAuthState } from "../hooks/use-auth";
import { AuthStatusPanel } from "./auth-status-panel";

interface AuthGuardProps {
  allowedRoles: readonly UserRole[];
  children: ReactNode;
}

export function AuthGuard({ allowedRoles, children }: AuthGuardProps) {
  const authState = useAuthState({ requireFreshSession: true });
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    if (authState.status === "unauthenticated") {
      router.replace("/login");
    }
  }, [authState.status, router]);

  if (
    authState.status === "loading" ||
    authState.status === "unauthenticated"
  ) {
    return (
      <AuthStatusPanel
        description="Checking your current session."
        title="Please wait"
      />
    );
  }

  if (authState.status === "error") {
    const isForbidden =
      typeof authState.error === "object" &&
      "statusCode" in authState.error &&
      authState.error.statusCode === 403;

    return (
      <AuthStatusPanel
        action={
          !isForbidden && (
            <Button
              onClick={() =>
                void queryClient.invalidateQueries({
                  queryKey: queryKeys.auth.currentUser,
                })
              }
              variant="secondary"
            >
              Try again
            </Button>
          )
        }
        description={
          isForbidden
            ? "Your account cannot access this area."
            : "We could not confirm your session. Try again."
        }
        title={isForbidden ? "Access unavailable" : "Session check unavailable"}
      />
    );
  }

  if (!hasRole(authState.user.role, allowedRoles)) {
    return (
      <AuthStatusPanel
        description="Your account does not have permission to view this area."
        title="Access denied"
      />
    );
  }

  return children;
}
