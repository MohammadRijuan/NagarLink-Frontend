"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import {
  cancelInvitation,
  createInvitation,
  getInvitationById,
  getManagedInvitations,
  getMyInvitations,
  respondToInvitation,
} from "../api/invitations-api";

export function useMyInvitations(page: number, limit: number) {
  return useQuery({
    queryKey: queryKeys.invitations.mine(page, limit),
    queryFn: () => getMyInvitations(page, limit),
  });
}

export function useManagedInvitations(page: number, limit: number) {
  return useQuery({
    queryKey: queryKeys.invitations.managed(page, limit),
    queryFn: () => getManagedInvitations(page, limit),
  });
}

export function useInvitation(id: string) {
  return useQuery({
    queryKey: queryKeys.invitations.detail(id),
    queryFn: () => getInvitationById(id),
    enabled: Boolean(id),
  });
}

export function useRespondToInvitation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      status: "ACCEPTED" | "REJECTED";
      responseNote?: string;
    }) => respondToInvitation(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.invitations.all,
      });
    },
  });
}

export function useCancelInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelInvitation,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.invitations.all,
      });
    },
  });
}

export function useCreateInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createInvitation,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.invitations.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workRequests.all,
      });
    },
  });
}
