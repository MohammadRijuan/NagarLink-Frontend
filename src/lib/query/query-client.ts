"use client";

import { QueryClient } from "@tanstack/react-query";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      mutations: {
        retry: false,
      },
      queries: {
        retry: 1,
        staleTime: 30_000,
        // The default (true) silently refetches every query whenever the
        // browser tab regains focus — including the session check, which
        // then re-runs its /auth/me -> /auth/refresh-token chain. With
        // devtools open or frequent tab switching this reads as the page
        // "reloading" on its own. Explicit user actions and navigations
        // still refetch as needed.
        refetchOnWindowFocus: false,
      },
    },
  });
}
