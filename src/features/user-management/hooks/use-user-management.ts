"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteUser, getUsers, updateUser } from "../api/user-management-api";
import type { ManagedUserRole } from "../types/user";

const USERS_KEY = ["managed-users"] as const;

export function useUsers(page: number, limit: number, searchTerm: string) {
  return useQuery({
    queryKey: [...USERS_KEY, { page, limit, searchTerm }],
    queryFn: () => getUsers(page, limit, searchTerm || undefined),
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
      payload: Partial<{
        name: string;
        phone: string;
        role: ManagedUserRole;
        isActive: boolean;
      }>;
    }) => updateUser(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: USERS_KEY });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: USERS_KEY });
    },
  });
}
