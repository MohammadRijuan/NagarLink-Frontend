import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type { CreatePaymentResponse, Payment } from "@/types/payment";

export function createPaymentSession(requestId: string) {
  return apiClient<ApiResponse<CreatePaymentResponse>>(
    apiEndpoints.payment.create,
    {
      method: "POST",
      body: { requestId },
    },
  );
}

export function getPayment(id: string) {
  return apiClient<ApiResponse<Payment>>(apiEndpoints.payment.detail(id));
}

export function approvePayment(id: string) {
  return apiClient<ApiResponse<{ success: boolean }>>(
    apiEndpoints.payment.approve(id),
    { method: "PATCH" },
  );
}
