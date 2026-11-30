"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import {
  createCategory,
  createDepartment,
  deleteCategory,
  deleteDepartment,
  getDepartments,
  updateCategory,
  updateDepartment,
} from "../api/departments-api";

export function useDepartments() {
  return useQuery({
    queryKey: queryKeys.departments.list(),
    queryFn: getDepartments,
    staleTime: 60_000,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.departments.all,
      });
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      updateDepartment(id, name),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.departments.all,
      });
    },
  });
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.departments.all,
      });
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      name,
      departmentId,
    }: {
      name: string;
      departmentId: string;
    }) => createCategory(name, departmentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.departments.all,
      });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      name,
      departmentId,
    }: {
      id: string;
      name: string;
      departmentId: string;
    }) => updateCategory(id, name, departmentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.departments.all,
      });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.departments.all,
      });
    },
  });
}
