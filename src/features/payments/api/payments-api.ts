import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { CreatePaymentResult, PaymentDetail } from "../types/payment";

export async function createPayment(
  requestId: string,
): Promise<CreatePaymentResult> {
  const response = await apiClient<ApiResponse<CreatePaymentResult>>(
    "/payments/create",
    {
      method: "POST",
      body: { requestId },
    },
  );
  return response.data;
}

export async function approvePayment(id: string): Promise<PaymentDetail> {
  const response = await apiClient<ApiResponse<PaymentDetail>>(
    `/payments/${id}/approve`,
    { method: "PATCH" },
  );
  return response.data;
}

export async function getPaymentById(id: string): Promise<PaymentDetail> {
  const response = await apiClient<ApiResponse<PaymentDetail>>(
    `/payments/${id}`,
  );
  return response.data;
}
