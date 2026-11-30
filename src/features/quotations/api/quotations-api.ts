import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { CreateQuotationValues } from "../schemas/quotation-schema";
import type {
  Quotation,
  QuotationListItem,
  QuotationStatus,
} from "../types/quotation";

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

export async function getQuotationById(id: string): Promise<Quotation> {
  const response = await apiClient<ApiResponse<Quotation>>(`/quotation/${id}`);
  return response.data;
}

export async function updateQuotation(
  id: string,
  proposedFee: number,
): Promise<Quotation> {
  const response = await apiClient<ApiResponse<Quotation>>(`/quotation/${id}`, {
    method: "PATCH",
    body: { proposedFee },
  });
  return response.data;
}

export async function getAllQuotations(
  page: number,
  limit: number,
): Promise<{
  data: QuotationListItem[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}> {
  return apiClient("/quotation", { query: { page, limit } });
}

export async function updateQuotationStatus(
  id: string,
  status: QuotationStatus,
): Promise<Quotation> {
  const response = await apiClient<ApiResponse<Quotation>>(
    `/quotation/${id}/status`,
    { method: "PATCH", body: { status } },
  );
  return response.data;
}

export async function deleteQuotation(id: string): Promise<void> {
  await apiClient<ApiResponse<unknown>>(`/quotation/${id}`, {
    method: "DELETE",
  });
}
