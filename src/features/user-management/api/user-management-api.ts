import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type {
  ManagedUser,
  ManagedUserRole,
  PaginatedResult,
} from "../types/user";

export async function getUsers(
  page: number,
  limit: number,
  searchTerm?: string,
): Promise<PaginatedResult<ManagedUser>> {
  return apiClient<PaginatedResult<ManagedUser>>("/users", {
    query: {
      page,
      limit,
      ...(searchTerm ? { searchTerm } : {}),
    },
  });
}

export async function updateUser(
  id: string,
  payload: Partial<{
    name: string;
    phone: string;
    role: ManagedUserRole;
    isActive: boolean;
  }>,
): Promise<ManagedUser> {
  const response = await apiClient<ApiResponse<ManagedUser>>(`/users/${id}`, {
    method: "PATCH",
    body: payload,
  });
  return response.data;
}

export async function deleteUser(id: string): Promise<void> {
  await apiClient<ApiResponse<unknown>>(`/users/${id}`, {
    method: "DELETE",
  });
}
