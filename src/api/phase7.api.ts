import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiMeta, ApiResponse } from "@/types/api";
import type {
  InvitationStatus,
  Phase7ListQuery,
  Quotation,
  QuotationStatus,
  StaffInvitation,
} from "@/types/phase7";

function queryString(query: Phase7ListQuery) {
  const search = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.sortBy) search.set("sortBy", query.sortBy);
  if (query.sortOrder) search.set("sortOrder", query.sortOrder);
  if (query.searchTerm) search.set("searchTerm", query.searchTerm);
  if (query.status) search.set("status", query.status);
  return `?${search.toString()}`;
}

export function listStaffInvitations(query: Phase7ListQuery) {
  return apiClient<ApiResponse<StaffInvitation[]>>(
    `${apiEndpoints.staffInvitation.my}${queryString(query)}`,
  );
}

export function listManagedInvitations(query: Phase7ListQuery) {
  return apiClient<ApiResponse<StaffInvitation[]>>(
    `${apiEndpoints.staffInvitation.collection}${queryString(query)}`,
  );
}

export function getStaffInvitation(id: string) {
  return apiClient<ApiResponse<StaffInvitation>>(
    apiEndpoints.staffInvitation.detail(id),
  );
}

export function createStaffInvitation(payload: {
  requestId: string;
  staffId: string;
}) {
  return apiClient<ApiResponse<StaffInvitation>>(
    apiEndpoints.staffInvitation.collection,
    { method: "POST", body: payload },
  );
}

export function respondToStaffInvitation(
  id: string,
  payload: {
    status: Extract<InvitationStatus, "ACCEPTED" | "REJECTED">;
    responseNote?: string;
  },
) {
  return apiClient<ApiResponse<StaffInvitation>>(
    apiEndpoints.staffInvitation.respond(id),
    { method: "PATCH", body: payload },
  );
}

export function deleteStaffInvitation(id: string) {
  return apiClient<ApiResponse<unknown>>(
    apiEndpoints.staffInvitation.detail(id),
    { method: "DELETE" },
  );
}

export function listMyQuotations(query: Phase7ListQuery) {
  return apiClient<ApiResponse<Quotation[]>>(
    `${apiEndpoints.quotation.my}${queryString(query)}`,
  );
}

export type AllQuotationsResponse = ApiResponse<{
  data: Quotation[];
  meta: ApiMeta;
}>;

export function listAllQuotations(query: Phase7ListQuery) {
  return apiClient<AllQuotationsResponse>(
    `${apiEndpoints.quotation.collection}${queryString(query)}`,
  );
}

export function getQuotation(id: string) {
  return apiClient<ApiResponse<Quotation>>(apiEndpoints.quotation.detail(id));
}

export function createQuotation(payload: {
  requestId: string;
  proposedFee: number;
}) {
  return apiClient<ApiResponse<Quotation>>(apiEndpoints.quotation.collection, {
    method: "POST",
    body: payload,
  });
}

export function updateQuotation(id: string, payload: { proposedFee: number }) {
  return apiClient<ApiResponse<Quotation>>(apiEndpoints.quotation.detail(id), {
    method: "PATCH",
    body: payload,
  });
}

export function updateQuotationStatus(id: string, status: QuotationStatus) {
  return apiClient<ApiResponse<Quotation>>(apiEndpoints.quotation.status(id), {
    method: "PATCH",
    body: { status },
  });
}

export function deleteQuotation(id: string) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.quotation.detail(id), {
    method: "DELETE",
  });
}

export function selectQuotation(quotationId: string) {
  return apiClient<ApiResponse<Quotation>>(apiEndpoints.quotation.select, {
    method: "POST",
    body: { quotationId },
  });
}
