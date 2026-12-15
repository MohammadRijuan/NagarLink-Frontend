import { apiClient } from "@/api/client";
import { apiEndpoints } from "@/api/endpoints";
import type { ApiResponse } from "@/types/api";
import type { DashboardSummary, PublicStats } from "@/types/dashboard";

export function getDashboardSummary() {
  return apiClient<ApiResponse<DashboardSummary>>(
    apiEndpoints.stats.dashboard,
  );
}

export function getPublicStats() {
  return apiClient<ApiResponse<PublicStats>>(apiEndpoints.stats.publicStats);
}
