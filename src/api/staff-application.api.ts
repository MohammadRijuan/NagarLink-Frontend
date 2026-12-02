import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type { StaffApplicationPayload } from "@/types/staff-application";

export function submitStaffApplication(payload: StaffApplicationPayload) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.staffApplication.create, {
    method: "POST",
    body: payload,
  });
}
