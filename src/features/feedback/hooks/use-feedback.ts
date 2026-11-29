"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { createFeedback, getMyFeedback } from "../api/feedback-api";

export function useMyFeedback() {
  return useQuery({
    queryKey: queryKeys.feedback.mine(),
    queryFn: getMyFeedback,
  });
}

export function useCreateFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createFeedback,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.feedback.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.assignments.all,
      });
    },
  });
}
