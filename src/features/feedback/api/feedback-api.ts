import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { CreateFeedbackValues } from "../schemas/feedback-schema";
import type { Feedback } from "../types/feedback";

export async function createFeedback(
  payload: CreateFeedbackValues,
): Promise<Feedback> {
  const response = await apiClient<ApiResponse<Feedback>>("/feedback", {
    method: "POST",
    body: payload,
  });
  return response.data;
}

export async function getMyFeedback(): Promise<Feedback[]> {
  const response = await apiClient<ApiResponse<Feedback[]>>(
    "/feedback/my-feedback",
  );
  return response.data;
}
