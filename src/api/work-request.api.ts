import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateWorkRequestPayload,
  UpdateWorkRequestPayload,
  WorkRequest,
  WorkRequestListQuery,
} from "@/types/work-request";

export async function listWorkRequests(query: WorkRequestListQuery) {
  const search = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.sortBy) search.set("sortBy", query.sortBy);
  if (query.sortOrder) search.set("sortOrder", query.sortOrder);
  if (query.searchTerm) search.set("searchTerm", query.searchTerm);
  if (query.status) search.set("status", query.status);

  return apiClient<ApiResponse<WorkRequest[]>>(
    `${apiEndpoints.workRequest.collection}?${search.toString()}`,
  );
}

export async function getWorkRequest(id: string) {
  return apiClient<ApiResponse<WorkRequest>>(
    apiEndpoints.workRequest.detail(id),
  );
}

export async function createWorkRequest(payload: CreateWorkRequestPayload) {
  return apiClient<ApiResponse<WorkRequest>>(
    apiEndpoints.workRequest.collection,
    {
      method: "POST",
      body: payload,
    },
  );
}

export async function updateWorkRequest(
  id: string,
  payload: UpdateWorkRequestPayload,
) {
  return apiClient<ApiResponse<WorkRequest>>(
    apiEndpoints.workRequest.detail(id),
    {
      method: "PATCH",
      body: payload,
    },
  );
}

export async function deleteWorkRequest(id: string) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.workRequest.detail(id), {
    method: "DELETE",
  });
}

export async function updateWorkRequestStatus(
  id: string,
  payload: { status: WorkRequest["status"]; rejectionReason?: string },
) {
  return apiClient<ApiResponse<WorkRequest>>(
    apiEndpoints.workRequest.status(id),
    {
      method: "PATCH",
      body: payload,
    },
  );
}

export async function declineWorkRequest(id: string) {
  return apiClient<ApiResponse<WorkRequest>>(
    apiEndpoints.workRequest.decline(id),
    { method: "PATCH" },
  );
}
