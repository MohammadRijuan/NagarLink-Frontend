import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { CreateStaffApplicationValues } from "../schemas/staff-application-schema";
import type {
  PaginatedResult,
  StaffApplication,
  StaffApplicationStatus,
} from "../types/staff-application";

export async function createStaffApplication(
  payload: CreateStaffApplicationValues,
): Promise<StaffApplication> {
  const response = await apiClient<ApiResponse<StaffApplication>>(
    "/staff-application",
    { method: "POST", body: payload },
  );
  return response.data;
}

export async function getStaffApplications(
  page: number,
  limit: number,
): Promise<PaginatedResult<StaffApplication>> {
  return apiClient<PaginatedResult<StaffApplication>>("/staff-application", {
    query: { page, limit },
  });
}

export async function reviewStaffApplication(
  id: string,
  status: Extract<StaffApplicationStatus, "APPROVED" | "REJECTED">,
): Promise<StaffApplication> {
  const response = await apiClient<ApiResponse<StaffApplication>>(
    `/staff-application/${id}`,
    { method: "PATCH", body: { status } },
  );
  return response.data;
}
