import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ApplicationStatus,
  Category,
  Department,
  ListQuery,
  StaffApplication,
  StaffRecord,
  UserRecord,
} from "@/types/phase6";

function queryString(query?: ListQuery) {
  if (!query) return "";
  const search = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.sortBy) search.set("sortBy", query.sortBy);
  if (query.sortOrder) search.set("sortOrder", query.sortOrder);
  if (query.searchTerm) search.set("searchTerm", query.searchTerm);
  return `?${search.toString()}`;
}

export function listStaffApplications(query: ListQuery) {
  return apiClient<ApiResponse<StaffApplication[]>>(
    `${apiEndpoints.staffApplication.collection}${queryString(query)}`,
  );
}

export function getStaffApplication(id: string) {
  return apiClient<ApiResponse<StaffApplication>>(
    apiEndpoints.staffApplication.detail(id),
  );
}

export function reviewStaffApplication(id: string, status: ApplicationStatus) {
  return apiClient<ApiResponse<StaffApplication>>(
    apiEndpoints.staffApplication.detail(id),
    {
      method: "PATCH",
      body: { status },
    },
  );
}

export function deleteStaffApplication(id: string) {
  return apiClient<ApiResponse<unknown>>(
    apiEndpoints.staffApplication.detail(id),
    { method: "DELETE" },
  );
}

export function listUsers(query: ListQuery) {
  return apiClient<ApiResponse<UserRecord[]>>(
    `${apiEndpoints.user.collection}${queryString(query)}`,
  );
}

export function getUser(id: string) {
  return apiClient<ApiResponse<UserRecord>>(apiEndpoints.user.detail(id));
}

export function updateUser(
  id: string,
  payload: {
    name?: string;
    phone?: string;
    role?: UserRecord["role"];
    isActive?: boolean;
    needPasswordChange?: boolean;
  },
) {
  return apiClient<ApiResponse<UserRecord>>(apiEndpoints.user.detail(id), {
    method: "PATCH",
    body: payload,
  });
}

export function deleteUser(id: string) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.user.detail(id), {
    method: "DELETE",
  });
}

export function listAllStaff(query: ListQuery) {
  return apiClient<ApiResponse<StaffRecord[]>>(
    `${apiEndpoints.user.allStaff}${queryString(query)}`,
  );
}

export function listStaff(query: ListQuery) {
  return apiClient<ApiResponse<StaffRecord[]>>(
    `${apiEndpoints.staff.collection}${queryString(query)}`,
  );
}

export async function listAllStaffRecords() {
  const firstPage = await listStaff({
    page: 1,
    limit: 100,
    sortBy: "name",
    sortOrder: "asc",
  });
  const totalPages = firstPage.meta?.totalPages ?? 1;
  if (totalPages <= 1) return firstPage;

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      listStaff({
        page: index + 2,
        limit: 100,
        sortBy: "name",
        sortOrder: "asc",
      }),
    ),
  );

  return {
    ...firstPage,
    data: [
      ...firstPage.data,
      ...remainingPages.flatMap((response) => response.data),
    ],
  };
}

export function getStaff(id: string) {
  return apiClient<ApiResponse<StaffRecord>>(apiEndpoints.staff.detail(id));
}

export function deleteStaff(id: string) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.staff.detail(id), {
    method: "DELETE",
  });
}

export function listStaffCategories(staffId: string) {
  return apiClient<ApiResponse<Category[]>>(
    apiEndpoints.staffCategory.list(staffId),
  );
}

export function assignStaffCategories(staffId: string, categoryIds: string[]) {
  return apiClient<ApiResponse<unknown>>(
    apiEndpoints.staffCategory.assign(staffId),
    {
      method: "POST",
      body: { categoryIds },
    },
  );
}

export function removeStaffCategory(staffId: string, categoryId: string) {
  return apiClient<ApiResponse<unknown>>(
    apiEndpoints.staffCategory.remove(staffId, categoryId),
    { method: "DELETE" },
  );
}

export function listDepartments() {
  return apiClient<ApiResponse<Department[]>>(
    apiEndpoints.department.collection,
  );
}

export function getDepartment(id: string) {
  return apiClient<ApiResponse<Department>>(apiEndpoints.department.detail(id));
}

export function createDepartment(name: string) {
  return apiClient<ApiResponse<Department>>(
    apiEndpoints.department.collection,
    {
      method: "POST",
      body: { name },
    },
  );
}

export function updateDepartment(id: string, name: string) {
  return apiClient<ApiResponse<Department>>(
    apiEndpoints.department.detail(id),
    {
      method: "PATCH",
      body: { name },
    },
  );
}

export function deleteDepartment(id: string) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.department.detail(id), {
    method: "DELETE",
  });
}

export function listCategories() {
  return apiClient<ApiResponse<Category[]>>(apiEndpoints.category.collection);
}

export function getCategory(id: string) {
  return apiClient<ApiResponse<Category>>(apiEndpoints.category.detail(id));
}

export function listCategoriesByDepartment(departmentId: string) {
  return apiClient<ApiResponse<Category[]>>(
    apiEndpoints.category.byDepartment(departmentId),
  );
}

export function createCategory(payload: {
  name: string;
  departmentId: string;
}) {
  return apiClient<ApiResponse<Category>>(apiEndpoints.category.collection, {
    method: "POST",
    body: payload,
  });
}

export function updateCategory(
  id: string,
  payload: { name: string; departmentId: string },
) {
  return apiClient<ApiResponse<Category>>(apiEndpoints.category.detail(id), {
    method: "PATCH",
    body: payload,
  });
}

export function deleteCategory(id: string) {
  return apiClient<ApiResponse<unknown>>(apiEndpoints.category.detail(id), {
    method: "DELETE",
  });
}
