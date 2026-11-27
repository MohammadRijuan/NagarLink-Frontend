import { apiClient } from "@/lib/api/client";
import type {
  CitizenWorkRequest,
  WorkRequestPage,
} from "../types/work-request";

interface WorkRequestListResponse {
  data: CitizenWorkRequest[];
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
    data: response.data.map(({ id, title, status, createdAt, department }) => ({
      id,
      title,
      status,
      createdAt,
      department: { name: department.name },
    })),
    meta: response.meta,
  };
}
