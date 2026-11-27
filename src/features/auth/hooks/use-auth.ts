"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/errors";
import { queryKeys } from "@/lib/query/query-keys";
import {
  getCurrentUser,
  login,
  loginWithGoogle,
  logout,
} from "../api/auth-api";
import type { AuthState } from "../types/auth";

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.currentUser,
    queryFn: getCurrentUser,
    retry: false,
  });
}

export function useAuthState(): AuthState {
  const query = useCurrentUser();

  if (query.isPending) {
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

  return useMutation({
    mutationFn: login,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.auth.currentUser,
      });
    },
  });
}

export function useGoogleLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginWithGoogle,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.auth.currentUser,
      });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
