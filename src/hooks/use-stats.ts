"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary, getPublicStats } from "@/api/stats.api";

export function useDashboardSummary() {
  return useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: getDashboardSummary,
    staleTime: 30_000,
    refetchInterval: 30_000,
  });
}

export function usePublicStats() {
  return useQuery({
    queryKey: ["public", "stats"],
    queryFn: getPublicStats,
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
