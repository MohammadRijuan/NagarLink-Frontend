"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getVerifiedCurrentUser,
  useCurrentUser,
} from "@/features/auth/hooks/use-auth";
import { queryKeys } from "@/lib/query/query-keys";
import { getCitizenWorkRequests } from "../api/work-requests-api";

export function useCitizenWorkRequests(page: number, limit: number) {
  const userQuery = useCurrentUser();
  const userId = getVerifiedCurrentUser(userQuery)?.id ?? null;

  return useQuery({
    enabled: userId !== null,
    queryKey: queryKeys.workRequests.list(userId, page, limit),
    queryFn: () => getCitizenWorkRequests(page, limit),
  });
}
