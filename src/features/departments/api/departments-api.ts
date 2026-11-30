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

export async function updateDepartment(
  id: string,
  name: string,
): Promise<Department> {
  const response = await apiClient<ApiResponse<Department>>(
    `/departments/${id}`,
    { method: "PATCH", body: { name } },
  );
  return response.data;
}

export async function deleteDepartment(id: string): Promise<void> {
  await apiClient<ApiResponse<unknown>>(`/departments/${id}`, {
    method: "DELETE",
  });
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

export async function updateCategory(
  id: string,
  name: string,
  departmentId: string,
): Promise<void> {
  await apiClient<ApiResponse<unknown>>(`/categories/${id}`, {
    method: "PATCH",
    body: { name, departmentId },
  });
}

export async function deleteCategory(id: string): Promise<void> {
  await apiClient<ApiResponse<unknown>>(`/categories/${id}`, {
    method: "DELETE",
  });
}
