"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  assignStaffCategories,
  createCategory,
  createDepartment,
  deleteCategory,
  deleteDepartment,
  deleteStaff,
  deleteStaffApplication,
  deleteUser,
  getStaff,
  getStaffApplication,
  getUser,
  listAllStaff,
  listAllStaffRecords,
  listCategories,
  listCategoriesByDepartment,
  listDepartments,
  listStaff,
  listStaffApplications,
  listStaffCategories,
  listUsers,
  removeStaffCategory,
  reviewStaffApplication,
  updateCategory,
  updateDepartment,
  updateUser,
} from "@/api/phase6.api";
import type { ApplicationStatus, ListQuery } from "@/types/phase6";

export const phase6Keys = {
  applications: ["staff-applications"] as const,
  application: (id: string) => ["staff-applications", id] as const,
  users: ["users"] as const,
  user: (id: string) => ["users", id] as const,
  staff: ["staff"] as const,
  staffDetail: (id: string) => ["staff", id] as const,
  staffCategories: (id: string) => ["staff-categories", id] as const,
  departments: ["departments"] as const,
  categories: ["categories"] as const,
};

export function useStaffApplications(query: ListQuery) {
  return useQuery({
    queryKey: [...phase6Keys.applications, query],
    queryFn: () => listStaffApplications(query),
  });
}

export function useStaffApplication(id: string) {
  return useQuery({
    queryKey: phase6Keys.application(id),
    queryFn: () => getStaffApplication(id),
  });
}

export function useReviewStaffApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ApplicationStatus }) =>
      reviewStaffApplication(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: phase6Keys.applications,
      });
    },
  });
}

export function useDeleteStaffApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteStaffApplication,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: phase6Keys.applications,
      });
    },
  });
}

export function useUsers(query: ListQuery) {
  return useQuery({
    queryKey: [...phase6Keys.users, query],
    queryFn: () => listUsers(query),
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: phase6Keys.user(id),
    queryFn: () => getUser(id),
    enabled: Boolean(id),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof updateUser>[1];
    }) => updateUser(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.users });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.users });
    },
  });
}

export function useAllStaff(query: ListQuery) {
  return useQuery({
    queryKey: [...phase6Keys.staff, "all-users", query],
    queryFn: () => listAllStaff(query),
  });
}

export function useStaff(query: ListQuery) {
  return useQuery({
    queryKey: [...phase6Keys.staff, query],
    queryFn: () => listStaff(query),
  });
}

export function useAllStaffRecords() {
  return useQuery({
    queryKey: [...phase6Keys.staff, "all-records"],
    queryFn: listAllStaffRecords,
  });
}

export function useStaffProfile(id: string) {
  return useQuery({
    queryKey: phase6Keys.staffDetail(id),
    queryFn: () => getStaff(id),
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteStaff,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.staff });
      void queryClient.invalidateQueries({ queryKey: phase6Keys.users });
    },
  });
}

export function useStaffCategories(staffId: string, enabled = true) {
  return useQuery({
    queryKey: phase6Keys.staffCategories(staffId),
    queryFn: () => listStaffCategories(staffId),
    enabled: Boolean(staffId) && enabled,
  });
}

export function useAssignStaffCategories() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      staffId,
      categoryIds,
    }: {
      staffId: string;
      categoryIds: string[];
    }) => assignStaffCategories(staffId, categoryIds),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: phase6Keys.staffCategories(variables.staffId),
      });
    },
  });
}

export function useRemoveStaffCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      staffId,
      categoryId,
    }: {
      staffId: string;
      categoryId: string;
    }) => removeStaffCategory(staffId, categoryId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: phase6Keys.staffCategories(variables.staffId),
      });
    },
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: phase6Keys.departments,
    queryFn: listDepartments,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.departments });
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      updateDepartment(id, name),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.departments });
    },
  });
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.departments });
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: phase6Keys.categories,
    queryFn: listCategories,
  });
}

export function useCategoriesByDepartment(departmentId: string) {
  return useQuery({
    queryKey: [...phase6Keys.categories, departmentId],
    queryFn: () => listCategoriesByDepartment(departmentId),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.categories });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { name: string; departmentId: string };
    }) => updateCategory(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.categories });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: phase6Keys.categories });
    },
  });
}
