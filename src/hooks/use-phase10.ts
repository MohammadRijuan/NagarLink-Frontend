"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createFeedback,
  listAllFeedback,
  listMyFeedback,
  listStaffFeedback,
} from "@/api/phase10.api";
import type { CreateFeedbackPayload } from "@/types/phase10";

export const phase10Keys = {
  all: ["feedback"] as const,
  mine: () => [...phase10Keys.all, "mine"] as const,
  staff: (id: string) => [...phase10Keys.all, "staff", id] as const,
};

export function useMyFeedback() {
  return useQuery({ queryKey: phase10Keys.mine(), queryFn: listMyFeedback });
}

export function useStaffFeedback(staffId: string) {
  return useQuery({
    queryKey: phase10Keys.staff(staffId),
    queryFn: () => listStaffFeedback(staffId),
    enabled: Boolean(staffId),
  });
}

export function useAllFeedback() {
  return useQuery({
    queryKey: [...phase10Keys.all, "all"],
    queryFn: listAllFeedback,
  });
}

export function useCreateFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFeedbackPayload) => createFeedback(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase10Keys.all });
      void queryClient.invalidateQueries({ queryKey: ["assignments"] });
    },
  });
}
