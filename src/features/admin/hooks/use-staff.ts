"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { assignStaffCategories, getAllStaff } from "../api/staff-api";

export function useAllStaff() {
  return useQuery({
    queryKey: queryKeys.staff.list(),
    queryFn: getAllStaff,
    staleTime: 30_000,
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
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
    },
  });
}
