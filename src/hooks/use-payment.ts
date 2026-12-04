"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approvePayment,
  createPaymentSession,
  getPayment,
} from "@/api/payment.api";

export const paymentKeys = {
  all: ["payments"] as const,
  detail: (id: string) => ["payments", "detail", id] as const,
};

export function usePayment(id: string) {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: () => getPayment(id),
    enabled: Boolean(id),
    refetchInterval: (query) =>
      query.state.data?.data.status === "PENDING" &&
      query.state.dataUpdateCount < 12
        ? 5000
        : false,
    refetchIntervalInBackground: false,
  });
}

export function useCreatePaymentSession() {
  return useMutation({ mutationFn: createPaymentSession });
}

export function useApprovePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approvePayment,
    onSuccess: (_response, id) => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: ["work-requests"] });
    },
  });
}
