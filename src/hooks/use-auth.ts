"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  forgotPassword,
  getCurrentUser,
  googleLogin,
  login,
  logout,
  refreshSession,
  register,
  resetPassword,
  verifyEmail,
} from "@/api/auth.api";
import type { AuthUser } from "@/types/auth";

export const authKeys = {
  all: ["auth"] as const,
  current: ["auth", "current"] as const,
};

export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.current,
    queryFn: getCurrentUser,
    retry: false,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: ({ session }) => {
      if (session.user) {
        queryClient.setQueryData(authKeys.current, {
          response: undefined,
          user: session.user,
        });
      } else {
        void queryClient.invalidateQueries({ queryKey: authKeys.current });
      }
    },
  });
}

export function useRefreshMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: refreshSession,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: authKeys.current });
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.setQueryData<{
        response: unknown;
        user: AuthUser | undefined;
      }>(authKeys.current, { response: undefined, user: undefined });
    },
  });
}

export function useRegisterMutation() {
  return useMutation({ mutationFn: register });
}

export function useVerifyEmailMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyEmail,
    onSuccess: ({ session }) => {
      if (session.user) {
        queryClient.setQueryData(authKeys.current, {
          response: undefined,
          user: session.user,
        });
      } else {
        void queryClient.invalidateQueries({ queryKey: authKeys.current });
      }
    },
  });
}

export function useGoogleLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (idToken: string) => googleLogin(idToken),
    onSuccess: ({ session }) => {
      if (session.user) {
        queryClient.setQueryData(authKeys.current, {
          response: undefined,
          user: session.user,
        });
      } else {
        void queryClient.invalidateQueries({ queryKey: authKeys.current });
      }
    },
  });
}

export function useForgotPasswordMutation() {
  return useMutation({ mutationFn: forgotPassword });
}

export function useResetPasswordMutation() {
  return useMutation({ mutationFn: resetPassword });
}
