"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { ApiClientError } from "@/api/client";
import { useCurrentUser } from "@/hooks/use-auth";
import type { AuthUser } from "@/types/auth";

type AuthContextValue = {
  user: AuthUser | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasSessionCheckError: boolean;
  retrySessionCheck: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const currentUser = useCurrentUser();
  const user = currentUser.data?.user;
  const hasSessionCheckError =
    currentUser.error != null &&
    user === undefined &&
    !(
      currentUser.error instanceof ApiClientError &&
      currentUser.error.statusCode === 401
    );
  const retrySessionCheck = useCallback(() => {
    void currentUser.refetch();
  }, [currentUser.refetch]);
  const value = useMemo(
    () => ({
      user,
      isLoading: currentUser.isLoading,
      isAuthenticated: Boolean(user),
      hasSessionCheckError,
      retrySessionCheck,
    }),
    [currentUser.isLoading, hasSessionCheckError, retrySessionCheck, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
