"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import {
  createQuotation,
  deleteQuotation,
  getAllQuotations,
  getQuotationById,
  selectQuotation,
  updateQuotation,
  updateQuotationStatus,
} from "../api/quotations-api";
import type { QuotationStatus } from "../types/quotation";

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

export function useQuotation(id: string | null) {
  return useQuery({
    queryKey: queryKeys.quotations.detail(id ?? ""),
    queryFn: () => getQuotationById(id as string),
    enabled: Boolean(id),
  });
}

export function useUpdateQuotation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (proposedFee: number) => updateQuotation(id, proposedFee),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.quotations.detail(id),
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

export function useAllQuotations(page: number, limit: number) {
  return useQuery({
    queryKey: [...queryKeys.quotations.all, "list", { page, limit }],
    queryFn: () => getAllQuotations(page, limit),
  });
}

export function useUpdateQuotationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: QuotationStatus }) =>
      updateQuotationStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.quotations.all,
      });
    },
  });
}

export function useDeleteQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteQuotation,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.quotations.all,
      });
    },
  });
}
