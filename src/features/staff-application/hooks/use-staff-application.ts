"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createStaffApplication,
  getStaffApplications,
  reviewStaffApplication,
} from "../api/staff-application-api";

const STAFF_APPLICATIONS_KEY = ["staff-applications"] as const;

export function useCreateStaffApplication() {
  return useMutation({
    mutationFn: createStaffApplication,
  });
}

export function useStaffApplications(page: number, limit: number) {
  return useQuery({
    queryKey: [...STAFF_APPLICATIONS_KEY, { page, limit }],
    queryFn: () => getStaffApplications(page, limit),
  });
}

export function useReviewStaffApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "APPROVED" | "REJECTED";
    }) => reviewStaffApplication(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: STAFF_APPLICATIONS_KEY,
      });
      void queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
  });
}
