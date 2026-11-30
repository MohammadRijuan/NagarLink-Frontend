import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import type { CreateInvitationValues } from "../schemas/invitation-schema";
import type {
  InvitationDetail,
  ManagedInvitation,
  MyInvitation,
  PaginatedResult,
} from "../types/invitation";

export async function getMyInvitations(
  page: number,
  limit: number,
): Promise<PaginatedResult<MyInvitation>> {
  return apiClient<PaginatedResult<MyInvitation>>(
    "/staff-invitation/my-invitations",
    {
      query: { page, limit },
    },
  );
}

export async function getManagedInvitations(
  page: number,
  limit: number,
): Promise<PaginatedResult<ManagedInvitation>> {
  return apiClient<PaginatedResult<ManagedInvitation>>("/staff-invitation", {
    query: { page, limit },
  });
}

export async function getInvitationById(id: string): Promise<InvitationDetail> {
  const response = await apiClient<ApiResponse<InvitationDetail>>(
    `/staff-invitation/${id}`,
  );
  return response.data;
}

export async function respondToInvitation(
  id: string,
  payload: { status: "ACCEPTED" | "REJECTED"; responseNote?: string },
): Promise<void> {
  await apiClient<ApiResponse<unknown>>(`/staff-invitation/${id}/respond`, {
    method: "PATCH",
    body: payload,
  });
}

export async function cancelInvitation(id: string): Promise<void> {
  await apiClient<ApiResponse<unknown>>(`/staff-invitation/${id}`, {
    method: "DELETE",
  });
}

export async function createInvitation(
  payload: CreateInvitationValues,
): Promise<void> {
  await apiClient<ApiResponse<unknown>>("/staff-invitation", {
    method: "POST",
    body: payload,
  });
}
