import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { CreateQuotationValues } from "../schemas/quotation-schema";
import type { Quotation } from "../types/quotation";

export async function createQuotation(
  payload: CreateQuotationValues,
): Promise<Quotation> {
  const response = await apiClient<ApiResponse<Quotation>>("/quotation", {
    method: "POST",
    body: payload,
  });
  return response.data;
}

export async function selectQuotation(quotationId: string): Promise<void> {
  await apiClient<ApiResponse<unknown>>("/quotation/select", {
    method: "POST",
    body: { quotationId },
  });
}
