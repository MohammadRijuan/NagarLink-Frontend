"use client";

import {
  type QueryClient,
  type UseQueryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";
import { ApiError } from "@/lib/api/errors";
import { queryKeys } from "@/lib/query/query-keys";
import { useAuthUiHint } from "@/providers/auth-ui-hint-provider";
import {
  getCurrentUser,
  login,
  loginWithGoogle,
  logout,
  registerCitizen,
  verifyEmail,
} from "../api/auth-api";
import type { AuthState, AuthUser } from "../types/auth";

type CurrentUserQueryOptions = Pick<
  UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>>,
  "refetchOnMount"
>;

function isAuthenticationRejection(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.statusCode === 401 || error.statusCode === 403)
  );
}

export function useCurrentUser(options: CurrentUserQueryOptions = {}) {
  const { setAuthenticatedHint } = useAuthUiHint();
  const query = useQuery({
    queryKey: queryKeys.auth.currentUser,
    queryFn: getCurrentUser,
    retry: false,
    ...options,
  });

  useEffect(() => {
    if (query.isSuccess) {
      setAuthenticatedHint(true);
    } else if (query.isError && isAuthenticationRejection(query.error)) {
      setAuthenticatedHint(false);
    }
  }, [query.error, query.isError, query.isSuccess, setAuthenticatedHint]);

  return query;
}

export function getVerifiedCurrentUser(
  query: ReturnType<typeof useCurrentUser>,
): AuthUser | undefined {
  if (
    !query.isSuccess ||
    query.isFetching ||
    (!query.isFetchedAfterMount && query.isStale)
  ) {
    return undefined;
  }

  return query.data;
}

async function getCurrentUserAfterSessionChange(queryClient: QueryClient) {
  queryClient.removeQueries({ queryKey: queryKeys.workRequests.all });
  await queryClient.resetQueries({
    queryKey: queryKeys.auth.currentUser,
    exact: true,
  });

  const queryState = queryClient.getQueryState<AuthUser>(
    queryKeys.auth.currentUser,
  );
  if (queryState?.status === "error") {
    throw queryState.error;
  }
  if (queryState?.data) {
    return queryState.data;
  }

  return queryClient.fetchQuery({
    queryKey: queryKeys.auth.currentUser,
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 30_000,
  });
}

export function useAuthState({
  requireFreshSession = false,
}: {
  requireFreshSession?: boolean;
} = {}): AuthState {
  const query = useCurrentUser(
    requireFreshSession ? { refetchOnMount: "always" } : {},
  );

  if (query.isPending || (requireFreshSession && query.isFetching)) {
    return { status: "loading" };
  }

  if (query.isError) {
    if (query.error instanceof ApiError && query.error.statusCode === 401) {
      return { status: "unauthenticated" };
    }

    return { status: "error", error: query.error };
  }

  return { status: "authenticated", user: query.data };
}

export function useLogin() {
  const queryClient = useQueryClient();
  const { setAuthenticatedHint } = useAuthUiHint();

  return useMutation({
    mutationFn: async (credentials: Parameters<typeof login>[0]) => {
      await login(credentials);
      setAuthenticatedHint(true, true);

      try {
        return await getCurrentUserAfterSessionChange(queryClient);
      } catch (error) {
        if (isAuthenticationRejection(error)) {
          setAuthenticatedHint(false);
        }
        throw error;
      }
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.currentUser, user);
    },
    onError: (error) => {
      if (isAuthenticationRejection(error)) {
        setAuthenticatedHint(false);
      }
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: registerCitizen,
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();
  const { setAuthenticatedHint } = useAuthUiHint();

  return useMutation({
    mutationFn: async (credentials: Parameters<typeof verifyEmail>[0]) => {
      await verifyEmail(credentials);
      setAuthenticatedHint(true, true);
      return getCurrentUserAfterSessionChange(queryClient);
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.currentUser, user);
    },
    onError: (error) => {
      if (isAuthenticationRejection(error)) {
        setAuthenticatedHint(false);
      }
    },
  });
}

export function useGoogleLogin() {
  const queryClient = useQueryClient();
  const { setAuthenticatedHint } = useAuthUiHint();

  return useMutation({
    mutationFn: async (idToken: string) => {
      await loginWithGoogle(idToken);
      setAuthenticatedHint(true, true);

      try {
        return await getCurrentUserAfterSessionChange(queryClient);
      } catch (error) {
        if (isAuthenticationRejection(error)) {
          setAuthenticatedHint(false);
        }
        throw error;
      }
    },
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.currentUser, user);
    },
    onError: (error) => {
      if (isAuthenticationRejection(error)) {
        setAuthenticatedHint(false);
      }
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { setAuthenticatedHint } = useAuthUiHint();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      setAuthenticatedHint(false);
      queryClient.clear();
    },
  });
}
