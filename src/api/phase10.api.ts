import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type { CreateFeedbackPayload, Feedback } from "@/types/phase10";

export function createFeedback(payload: CreateFeedbackPayload) {
  return apiClient<ApiResponse<Feedback>>(apiEndpoints.feedback.collection, {
    method: "POST",
    body: payload,
  });
}

export function listMyFeedback() {
  return apiClient<ApiResponse<Feedback[]>>(apiEndpoints.feedback.mine);
}

export function listStaffFeedback(staffId: string) {
  return apiClient<ApiResponse<Feedback[]>>(
    apiEndpoints.feedback.staff(staffId),
  );
}

export function listAllFeedback() {
  return apiClient<ApiResponse<Feedback[]>>(apiEndpoints.feedback.collection);
}
