"use client";

import { useQuery } from "@tanstack/react-query";
import { listDepartments } from "@/api/department.api";

export const departmentKeys = {
  all: ["departments"] as const,
  list: () => [...departmentKeys.all, "list"] as const,
};

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys.list(),
    queryFn: listDepartments,
  });
}
