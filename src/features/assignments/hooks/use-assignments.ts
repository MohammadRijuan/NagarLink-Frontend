"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import {
  getAssignmentById,
  getMyAssignments,
  reviewAssignmentCompletion,
  submitAssignmentCompletion,
  uploadWorkAttachment,
} from "../api/assignments-api";

export function useMyAssignments() {
  return useQuery({
    queryKey: queryKeys.assignments.mine(),
    queryFn: getMyAssignments,
  });
}

export function useAssignment(id: string) {
  return useQuery({
    queryKey: queryKeys.assignments.detail(id),
    queryFn: () => getAssignmentById(id),
    enabled: Boolean(id),
  });
}

export function useUploadWorkAttachment(assignmentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadWorkAttachment(assignmentId, file),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.assignments.detail(assignmentId),
      });
    },
  });
}

export function useSubmitAssignmentCompletion(assignmentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => submitAssignmentCompletion(assignmentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.assignments.all,
      });
    },
  });
}

export function useReviewAssignmentCompletion(assignmentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: "COMPLETED" | "ONGOING") =>
      reviewAssignmentCompletion(assignmentId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.assignments.all,
      });
    },
  });
}
