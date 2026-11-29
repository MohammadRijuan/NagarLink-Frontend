import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { Assignment, WorkAttachment } from "../types/assignment";

export async function getMyAssignments(): Promise<Assignment[]> {
  const response = await apiClient<ApiResponse<Assignment[]>>("/assignments");
  return response.data;
}

export async function getAssignmentById(id: string): Promise<Assignment> {
  const response = await apiClient<ApiResponse<Assignment>>(
    `/assignments/${id}`,
  );
  return response.data;
}

export async function uploadWorkAttachment(
  assignmentId: string,
  file: File,
): Promise<WorkAttachment> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient<ApiResponse<WorkAttachment>>(
    `/work-attachments/assignments/${assignmentId}`,
    {
      method: "POST",
      body: formData,
    },
  );
  return response.data;
}

export async function submitAssignmentCompletion(
  assignmentId: string,
): Promise<Assignment> {
  const response = await apiClient<ApiResponse<Assignment>>(
    `/assignments/${assignmentId}/submit-completion`,
    { method: "PATCH" },
  );
  return response.data;
}

export async function reviewAssignmentCompletion(
  assignmentId: string,
  status: "COMPLETED" | "ONGOING",
): Promise<Assignment> {
  const response = await apiClient<ApiResponse<Assignment>>(
    `/assignments/${assignmentId}/review`,
    { method: "PATCH", body: { status } },
  );
  return response.data;
}
