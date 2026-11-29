"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { createQuotation, selectQuotation } from "../api/quotations-api";

export function useCreateQuotation(requestId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createQuotation,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.invitations.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.detail(requestId),
      });
    },
  });
}

export function useSelectQuotation(requestId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: selectQuotation,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.detail(requestId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.all,
      });
    },
  });
}
