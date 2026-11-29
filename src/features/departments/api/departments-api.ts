import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { Department } from "../types/department";

export async function getDepartments(): Promise<Department[]> {
  const response = await apiClient<ApiResponse<Department[]>>("/departments");
  return response.data;
}

export async function createDepartment(name: string): Promise<Department> {
  const response = await apiClient<ApiResponse<Department>>("/departments", {
    method: "POST",
    body: { name },
  });
  return response.data;
}

export async function createCategory(
  name: string,
  departmentId: string,
): Promise<void> {
  await apiClient<ApiResponse<unknown>>("/categories", {
    method: "POST",
    body: { name, departmentId },
  });
}
