import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type { Assignment, WorkAttachment } from "@/types/phase9";

export function listAssignments() {
  return apiClient<ApiResponse<Assignment[]>>(
    apiEndpoints.assignment.collection,
  );
}

export function getAssignment(id: string) {
  return apiClient<ApiResponse<Assignment>>(apiEndpoints.assignment.detail(id));
}

export function submitAssignmentCompletion(id: string) {
  return apiClient<ApiResponse<Assignment>>(
    apiEndpoints.assignment.submitCompletion(id),
    { method: "PATCH" },
  );
}

export function reviewAssignment(id: string, status: "COMPLETED" | "ONGOING") {
  return apiClient<ApiResponse<Assignment>>(
    apiEndpoints.assignment.review(id),
    { method: "PATCH", body: { status } },
  );
}

export function listWorkAttachments(assignmentId: string) {
  return apiClient<ApiResponse<WorkAttachment[]>>(
    apiEndpoints.workAttachment.collection(assignmentId),
  );
}

export function getWorkAttachment(id: string) {
  return apiClient<ApiResponse<WorkAttachment>>(
    apiEndpoints.workAttachment.detail(id),
  );
}

export function uploadWorkAttachment(assignmentId: string, file: File) {
  const body = new FormData();
  body.append("file", file);
  return apiClient<ApiResponse<WorkAttachment>>(
    apiEndpoints.workAttachment.collection(assignmentId),
    { method: "POST", body },
  );
}

export function deleteWorkAttachment(id: string) {
  return apiClient<ApiResponse<unknown>>(
    apiEndpoints.workAttachment.detail(id),
    { method: "DELETE" },
  );
}
