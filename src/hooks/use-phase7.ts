"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createQuotation,
  createStaffInvitation,
  deleteQuotation,
  deleteStaffInvitation,
  getQuotation,
  getStaffInvitation,
  listAllQuotations,
  listManagedInvitations,
  listMyQuotations,
  listStaffInvitations,
  respondToStaffInvitation,
  selectQuotation,
  updateQuotation,
  updateQuotationStatus,
} from "@/api/phase7.api";
import type { Phase7ListQuery, QuotationStatus } from "@/types/phase7";

export const phase7Keys = {
  invitations: ["invitations"] as const,
  invitation: (id: string) => ["invitation", id] as const,
  quotations: ["quotations"] as const,
  quotation: (id: string) => ["quotation", id] as const,
};

export function useStaffInvitations(query: Phase7ListQuery) {
  return useQuery({
    queryKey: [...phase7Keys.invitations, "staff", query],
    queryFn: () => listStaffInvitations(query),
  });
}

export function useManagedInvitations(query: Phase7ListQuery) {
  return useQuery({
    queryKey: [...phase7Keys.invitations, "managed", query],
    queryFn: () => listManagedInvitations(query),
  });
}

export function useStaffInvitation(id: string) {
  return useQuery({
    queryKey: phase7Keys.invitation(id),
    queryFn: () => getStaffInvitation(id),
  });
}

export function useCreateStaffInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStaffInvitation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase7Keys.invitations });
    },
  });
}

export function useRespondStaffInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { status: "ACCEPTED" | "REJECTED"; responseNote?: string };
    }) => respondToStaffInvitation(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: phase7Keys.invitations });
      void queryClient.invalidateQueries({
        queryKey: phase7Keys.invitation(variables.id),
      });
    },
  });
}

export function useDeleteStaffInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteStaffInvitation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase7Keys.invitations });
    },
  });
}

export function useMyQuotations(query: Phase7ListQuery) {
  return useQuery({
    queryKey: [...phase7Keys.quotations, "mine", query],
    queryFn: () => listMyQuotations(query),
  });
}

export function useAllQuotations(query: Phase7ListQuery) {
  return useQuery({
    queryKey: [...phase7Keys.quotations, "all", query],
    queryFn: () => listAllQuotations(query),
  });
}

export function useQuotation(id: string) {
  return useQuery({
    queryKey: phase7Keys.quotation(id),
    queryFn: () => getQuotation(id),
  });
}

export function useCreateQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createQuotation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase7Keys.quotations });
    },
  });
}

export function useUpdateQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, proposedFee }: { id: string; proposedFee: number }) =>
      updateQuotation(id, { proposedFee }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: phase7Keys.quotations });
      void queryClient.invalidateQueries({
        queryKey: phase7Keys.quotation(variables.id),
      });
    },
  });
}

export function useUpdateQuotationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: QuotationStatus }) =>
      updateQuotationStatus(id, status),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: phase7Keys.quotations });
      void queryClient.invalidateQueries({
        queryKey: phase7Keys.quotation(variables.id),
      });
    },
  });
}

export function useDeleteQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteQuotation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase7Keys.quotations });
    },
  });
}

export function useSelectQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: selectQuotation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase7Keys.quotations });
      void queryClient.invalidateQueries({
        predicate: (query) =>
          Array.isArray(query.queryKey) &&
          query.queryKey.includes("work-requests"),
      });
    },
  });
}
