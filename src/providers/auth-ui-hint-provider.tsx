"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { queryKeys } from "@/lib/query/query-keys";

const AUTH_UI_HINT_KEY = "nagarlink.authenticated-ui";

interface AuthUiHintContextValue {
  isAuthenticatedHint: boolean;
  setAuthenticatedHint: (isAuthenticated: boolean) => void;
}

const AuthUiHintContext = createContext<AuthUiHintContextValue | null>(null);

function readAuthUiHint(): boolean {
  try {
    return window.localStorage.getItem(AUTH_UI_HINT_KEY) === "true";
  } catch {
    return false;
  }
}

export function AuthUiHintProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [isAuthenticatedHint, setIsAuthenticatedHint] = useState(false);
  const hasResolvedHint = useRef(false);

  const setAuthenticatedHint = useCallback((isAuthenticated: boolean) => {
    hasResolvedHint.current = true;
    setIsAuthenticatedHint(isAuthenticated);

    try {
      const currentHint =
        window.localStorage.getItem(AUTH_UI_HINT_KEY) === "true";
      if (currentHint !== isAuthenticated) {
        if (isAuthenticated) {
          window.localStorage.setItem(AUTH_UI_HINT_KEY, "true");
        } else {
          window.localStorage.removeItem(AUTH_UI_HINT_KEY);
        }
      }
    } catch {
      // The hint is optional; the verified session query remains authoritative.
    }
  }, []);

  useEffect(() => {
    if (!hasResolvedHint.current) {
      hasResolvedHint.current = true;
      setIsAuthenticatedHint(readAuthUiHint());
    }

    function handleStorage(event: StorageEvent) {
      if (event.key !== AUTH_UI_HINT_KEY && event.key !== null) {
        return;
      }

      const isAuthenticated = event.newValue === "true";
      hasResolvedHint.current = true;
      setIsAuthenticatedHint(isAuthenticated);

      if (isAuthenticated) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.auth.currentUser,
        });
      } else {
        void queryClient.resetQueries({
          queryKey: queryKeys.auth.currentUser,
          exact: true,
        });
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [queryClient]);

  const contextValue = useMemo(
    () => ({ isAuthenticatedHint, setAuthenticatedHint }),
    [isAuthenticatedHint, setAuthenticatedHint],
  );

  return (
    <AuthUiHintContext.Provider value={contextValue}>
      {children}
    </AuthUiHintContext.Provider>
  );
}

export function useAuthUiHint() {
  const context = useContext(AuthUiHintContext);

  if (!context) {
    throw new Error("useAuthUiHint must be used within AuthUiHintProvider.");
  }

  return context;
}
