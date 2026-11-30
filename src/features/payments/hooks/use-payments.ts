"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import {
  approvePayment,
  createPayment,
  getPaymentById,
} from "../api/payments-api";

export function useCreatePayment(requestId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => createPayment(requestId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.detail(requestId),
      });
    },
  });
}

export function useApprovePayment(requestId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approvePayment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.detail(requestId),
      });
    },
  });
}

export function usePayment(id: string | null) {
  return useQuery({
    queryKey: queryKeys.payments.detail(id ?? ""),
    queryFn: () => getPaymentById(id as string),
    enabled: Boolean(id),
    refetchInterval: (query) =>
      query.state.data?.status === "PENDING" ? 4000 : false,
  });
}
