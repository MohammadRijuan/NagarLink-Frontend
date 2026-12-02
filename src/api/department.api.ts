import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type { DepartmentSummary } from "@/types/work-request";

export async function listDepartments() {
  return apiClient<ApiResponse<DepartmentSummary[]>>(
    apiEndpoints.department.collection,
  );
}
