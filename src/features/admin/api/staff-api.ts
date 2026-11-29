import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { StaffMember } from "../types/staff";

interface StaffListResponse {
  data: StaffMember[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export async function getAllStaff(): Promise<StaffMember[]> {
  const response = await apiClient<StaffListResponse>("/staff", {
    query: { limit: 100 },
  });
  return response.data;
}

export async function assignStaffCategories(
  staffId: string,
  categoryIds: string[],
): Promise<void> {
  await apiClient<ApiResponse<unknown>>(
    `/staff-category/${staffId}/categories`,
    {
      method: "POST",
      body: { categoryIds },
    },
  );
}
