"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getVerifiedCurrentUser,
  useCurrentUser,
} from "@/features/auth/hooks/use-auth";
import { queryKeys } from "@/lib/query/query-keys";
import {
  createWorkRequest,
  getCitizenWorkRequests,
  getWorkRequestById,
  rejectWorkRequest,
} from "../api/work-requests-api";

export function useCitizenWorkRequests(page: number, limit: number) {
  const userQuery = useCurrentUser();
  const userId = getVerifiedCurrentUser(userQuery)?.id ?? null;

  return useQuery({
    enabled: userId !== null,
    queryKey: queryKeys.workRequests.list(userId, page, limit),
    queryFn: () => getCitizenWorkRequests(page, limit),
  });
}

export function useManagerWorkRequests(page: number, limit: number) {
  return useQuery({
    queryKey: [...queryKeys.workRequests.all, "manager", { page, limit }],
    queryFn: () => getCitizenWorkRequests(page, limit),
  });
}

export function useWorkRequest(id: string) {
  return useQuery({
    queryKey: queryKeys.workRequests.detail(id),
    queryFn: () => getWorkRequestById(id),
    enabled: Boolean(id),
  });
}

export function useRejectWorkRequest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rejectionReason: string) =>
      rejectWorkRequest(id, rejectionReason),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.detail(id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.all,
      });
    },
  });
}

export function useCreateWorkRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createWorkRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.all,
      });
    },
  });
}
