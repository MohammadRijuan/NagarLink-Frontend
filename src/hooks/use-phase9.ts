"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteWorkAttachment,
  getAssignment,
  getWorkAttachment,
  listAssignments,
  listWorkAttachments,
  reviewAssignment,
  submitAssignmentCompletion,
  uploadWorkAttachment,
} from "@/api/phase9.api";

export const phase9Keys = {
  assignments: ["assignments"] as const,
  assignment: (id: string) => ["assignments", "detail", id] as const,
  attachments: (assignmentId: string) =>
    ["work-attachments", assignmentId] as const,
  attachment: (id: string) => ["work-attachment", id] as const,
};

export function useAssignments() {
  return useQuery({
    queryKey: phase9Keys.assignments,
    queryFn: listAssignments,
    refetchInterval: 30_000,
  });
}
export function useAssignment(id: string) {
  return useQuery({
    queryKey: phase9Keys.assignment(id),
    queryFn: () => getAssignment(id),
    enabled: Boolean(id),
  });
}
export function useWorkAttachments(id: string) {
  return useQuery({
    queryKey: phase9Keys.attachments(id),
    queryFn: () => listWorkAttachments(id),
    enabled: Boolean(id),
  });
}
export function useWorkAttachment(id: string) {
  return useQuery({
    queryKey: phase9Keys.attachment(id),
    queryFn: () => getWorkAttachment(id),
    enabled: Boolean(id),
  });
}

function useInvalidateAssignment(id: string) {
  const client = useQueryClient();
  return () => {
    void client.invalidateQueries({ queryKey: phase9Keys.assignments });
    void client.invalidateQueries({ queryKey: phase9Keys.assignment(id) });
    void client.invalidateQueries({ queryKey: phase9Keys.attachments(id) });
  };
}

export function useSubmitAssignmentCompletion(id: string) {
  const invalidate = useInvalidateAssignment(id);
  return useMutation({
    mutationFn: () => submitAssignmentCompletion(id),
    onSuccess: invalidate,
  });
}
export function useReviewAssignment(id: string) {
  const invalidate = useInvalidateAssignment(id);
  return useMutation({
    mutationFn: (status: "COMPLETED" | "ONGOING") =>
      reviewAssignment(id, status),
    onSuccess: invalidate,
  });
}
export function useUploadWorkAttachment(id: string) {
  const invalidate = useInvalidateAssignment(id);
  return useMutation({
    mutationFn: (file: File) => uploadWorkAttachment(id, file),
    onSuccess: invalidate,
  });
}
export function useDeleteWorkAttachment(assignmentId: string) {
  const invalidate = useInvalidateAssignment(assignmentId);
  return useMutation({
    mutationFn: deleteWorkAttachment,
    onSuccess: invalidate,
  });
}
