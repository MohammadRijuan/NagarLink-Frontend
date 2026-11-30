import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { CreateWorkRequestValues } from "../schemas/work-request-schema";
import type {
  CitizenWorkRequest,
  WorkRequestDetail,
  WorkRequestPage,
} from "../types/work-request";

interface WorkRequestListResponse {
  data: (CitizenWorkRequest & { citizen?: { name: string } })[];
  meta: WorkRequestPage["meta"];
}

export async function getCitizenWorkRequests(
  page: number,
  limit: number,
): Promise<WorkRequestPage> {
  const response = await apiClient<WorkRequestListResponse>("/work-request", {
    query: { page, limit },
  });

  return {
    data: response.data.map(
      ({ id, title, status, createdAt, department, citizen }) => ({
        id,
        title,
        status,
        createdAt,
        department: { name: department.name },
        citizenName: citizen?.name,
      }),
    ),
    meta: response.meta,
  };
}

export async function getWorkRequestById(
  id: string,
): Promise<WorkRequestDetail> {
  const response = await apiClient<ApiResponse<WorkRequestDetail>>(
    `/work-request/${id}`,
  );
  return response.data;
}

export async function rejectWorkRequest(
  id: string,
  rejectionReason: string,
): Promise<void> {
  await apiClient<ApiResponse<unknown>>(`/work-request/${id}/status`, {
    method: "PATCH",
    body: { status: "REJECTED", rejectionReason },
  });
}

export async function createWorkRequest(
  payload: CreateWorkRequestValues,
): Promise<WorkRequestDetail> {
  const response = await apiClient<ApiResponse<WorkRequestDetail>>(
    "/work-request",
    {
      method: "POST",
      body: payload,
    },
  );
  return response.data;
}
