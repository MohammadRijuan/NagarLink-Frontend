"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/errors";
import { getDashboardRoute, ROLE_LABELS } from "@/lib/auth/roles";
import { useAuthUiHint } from "@/providers/auth-ui-hint-provider";
import {
  getVerifiedCurrentUser,
  useCurrentUser,
  useLogout,
} from "../hooks/use-auth";

interface AuthNavigationProps {
  compact?: boolean;
  showDashboardLink?: boolean;
  showGuestLinks?: boolean;
  showProfile?: boolean;
  showSessionStatus?: boolean;
}

function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? `Sign out could not be confirmed: ${error.message}. Your server session may still be active.`
    : "Sign out could not be confirmed. Your server session may still be active.";
}

function isAuthenticationRejection(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.statusCode === 401 || error.statusCode === 403)
  );
}

function SessionVerificationNotice({
  isRetrying,
  onRetry,
  isAuthenticatedHint,
}: {
  isRetrying: boolean;
  onRetry: () => void;
  isAuthenticatedHint: boolean;
}) {
  return (
    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
      <output className="max-w-[35rem] text-sm leading-5 text-foreground-secondary">
        We couldn&apos;t verify your session. Your sign-in status is unknown.
        {isAuthenticatedHint && " You can still try to sign out."}
      </output>
      <Button
        className="shrink-0"
        disabled={isRetrying}
        onClick={onRetry}
        variant="quiet"
      >
        {isRetrying ? "Retrying…" : "Retry session"}
      </Button>
    </div>
  );
}

export function AuthNavigation({
  compact = false,
  showDashboardLink = true,
  showGuestLinks = true,
  showProfile = true,
  showSessionStatus = true,
}: AuthNavigationProps = {}) {
  const currentUserQuery = useCurrentUser();
  const { isAuthenticatedHint } = useAuthUiHint();
  const logoutMutation = useLogout();
  const router = useRouter();
  const user = getVerifiedCurrentUser(currentUserQuery);
  const dashboardRoute = user ? getDashboardRoute(user.role) : null;
  const sessionRejected =
    currentUserQuery.isError &&
    isAuthenticationRejection(currentUserQuery.error);
  const sessionVerificationFailed =
    currentUserQuery.isError && !sessionRejected;
  const showLogout = Boolean(user) || (isAuthenticatedHint && !sessionRejected);

  if (showLogout) {
    return (
      <div className="flex w-full flex-wrap items-center justify-end gap-3 sm:w-auto sm:gap-4">
        {showProfile && user ? (
          <p className="hidden text-right text-sm text-foreground-secondary sm:block">
            <span className="block font-medium text-foreground">
              {user.name}
            </span>
            {ROLE_LABELS[user.role]}
          </p>
        ) : null}
        {showDashboardLink && dashboardRoute && (
          <Link
            className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            href={dashboardRoute}
          >
            Dashboard
          </Link>
        )}
        {showSessionStatus && sessionVerificationFailed && (
          <SessionVerificationNotice
            isAuthenticatedHint={isAuthenticatedHint}
            isRetrying={currentUserQuery.isFetching}
            onRetry={() => void currentUserQuery.refetch()}
          />
        )}
        <Button
          aria-label={compact ? "Sign out" : undefined}
          className={compact ? "size-11 p-0" : undefined}
          disabled={logoutMutation.isPending}
          onClick={() =>
            logoutMutation.mutate(undefined, {
              onSuccess: () => {
                toast.success("You are signed out.");
                router.replace("/");
              },
              onError: (error) => toast.error(getErrorMessage(error)),
            })
          }
          variant="secondary"
        >
          {compact ? (
            <>
              <LogOut aria-hidden="true" size={18} />
              <span className="sr-only">
                {logoutMutation.isPending ? "Signing out" : "Sign out"}
              </span>
            </>
          ) : logoutMutation.isPending ? (
            "Signing out…"
          ) : (
            "Sign out"
          )}
        </Button>
      </div>
    );
  }

  if (!showGuestLinks) {
    return null;
  }

  return (
    <nav
      aria-label="Account"
      className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:gap-3"
    >
      {showSessionStatus && sessionVerificationFailed && (
        <SessionVerificationNotice
          isAuthenticatedHint={isAuthenticatedHint}
          isRetrying={currentUserQuery.isFetching}
          onRetry={() => void currentUserQuery.refetch()}
        />
      )}
      {showSessionStatus &&
        currentUserQuery.isError &&
        currentUserQuery.error instanceof ApiError &&
        currentUserQuery.error.statusCode === 403 && (
          <output className="hidden text-sm text-danger sm:block">
            Account access unavailable
          </output>
        )}
      <Link
        className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        href="/login"
      >
        Sign in
      </Link>
      <Link
        className="inline-flex min-h-11 items-center rounded-sm bg-primary px-3 text-sm font-semibold text-white hover:bg-primary/90 sm:px-4"
        href="/register"
      >
        Create account
      </Link>
    </nav>
  );
}
