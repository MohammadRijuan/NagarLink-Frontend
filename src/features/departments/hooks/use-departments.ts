"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import {
  createCategory,
  createDepartment,
  getDepartments,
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
