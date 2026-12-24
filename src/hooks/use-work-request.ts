"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createWorkRequest,
  declineWorkRequest,
  deleteWorkRequest,
  getWorkRequest,
  listWorkRequests,
  updateWorkRequest,
  updateWorkRequestStatus,
} from "@/api/work-request.api";
import type {
  UpdateWorkRequestPayload,
  WorkRequestListQuery,
} from "@/types/work-request";

export const workRequestKeys = {
  all: ["work-requests"] as const,
  lists: () => [...workRequestKeys.all, "list"] as const,
  list: (query: WorkRequestListQuery) =>
    [...workRequestKeys.lists(), query] as const,
  details: () => [...workRequestKeys.all, "detail"] as const,
  detail: (id: string) => [...workRequestKeys.details(), id] as const,
};

export function useWorkRequests(query: WorkRequestListQuery) {
  return useQuery({
    queryKey: workRequestKeys.list(query),
    queryFn: () => listWorkRequests(query),
    refetchInterval: 30_000,
  });
}

export function useWorkRequest(id: string) {
  return useQuery({
    queryKey: workRequestKeys.detail(id),
    queryFn: () => getWorkRequest(id),
    enabled: Boolean(id),
  });
}

export function useCreateWorkRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createWorkRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workRequestKeys.lists() });
    },
  });
}

export function useUpdateWorkRequest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateWorkRequestPayload) =>
      updateWorkRequest(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: workRequestKeys.detail(id),
      });
      void queryClient.invalidateQueries({ queryKey: workRequestKeys.lists() });
    },
  });
}

export function useDeleteWorkRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteWorkRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workRequestKeys.lists() });
    },
  });
}

export function useUpdateWorkRequestStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { status: "REQUESTED" | "REJECTED"; rejectionReason?: string };
    }) => updateWorkRequestStatus(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: workRequestKeys.lists() });
      void queryClient.invalidateQueries({
        queryKey: workRequestKeys.detail(variables.id),
      });
    },
  });
}

export function useDeclineWorkRequest(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => declineWorkRequest(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: workRequestKeys.detail(id),
      });
      void queryClient.invalidateQueries({ queryKey: workRequestKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
