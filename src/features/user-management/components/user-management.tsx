"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api/errors";
import {
  useDeleteUser,
  useUpdateUser,
  useUsers,
} from "../hooks/use-user-management";
import type { ManagedUserRole } from "../types/user";

const ROLES: ManagedUserRole[] = ["ADMIN", "MANAGER", "STAFF", "CITIZEN"];

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "This action could not be completed. Please try again.";
}

export function UserManagement() {
  const currentUserQuery = useCurrentUser();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const usersQuery = useUsers(page, 10, searchTerm);
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (usersQuery.isPending) {
    return <p className="text-sm text-foreground-secondary">Loading users…</p>;
  }

  if (usersQuery.isError) {
    return (
      <p className="text-sm text-danger">{errorMessage(usersQuery.error)}</p>
    );
  }

  const users = usersQuery.data.data;
  const pagination = usersQuery.data.meta;
  const selfId = currentUserQuery.data?.id;

  return (
    <div className="space-y-5">
      <form
        className="flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSearchTerm(searchInput.trim());
        }}
      >
        <Input
          aria-label="Search users by name or email"
          className="max-w-xs"
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search by name or email"
          value={searchInput}
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {users.length === 0 && (
        <p className="text-sm text-foreground-secondary">No users found.</p>
      )}

      <ul className="space-y-3">
        {users.map((user) => {
          const isSelf = user.id === selfId;
          return (
            <li
              className="flex flex-wrap items-center justify-between gap-4 border border-border bg-surface p-4"
              key={user.id}
            >
              <div className="min-w-0">
                <p className="font-semibold text-foreground">
                  {user.name}
                  {isSelf && (
                    <span className="ml-2 text-xs font-normal text-foreground-secondary">
                      (you)
                    </span>
                  )}
                </p>
                <p className="text-sm text-foreground-secondary">
                  {user.email}
                  {user.phone ? ` · ${user.phone}` : ""}
                </p>
                {!user.isActive && (
                  <span className="mt-1 inline-block rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger">
                    Deactivated
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="flex min-h-11 rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary"
                  disabled={isSelf || updateUser.isPending}
                  onChange={(event) =>
                    updateUser.mutate(
                      {
                        id: user.id,
                        payload: {
                          role: event.target.value as ManagedUserRole,
                        },
                      },
                      {
                        onSuccess: () => toast.success("Role updated."),
                        onError: (error) => toast.error(errorMessage(error)),
                      },
                    )
                  }
                  value={user.role}
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                <Button
                  disabled={isSelf || updateUser.isPending}
                  onClick={() =>
                    updateUser.mutate(
                      { id: user.id, payload: { isActive: !user.isActive } },
                      {
                        onSuccess: () =>
                          toast.success(
                            user.isActive
                              ? "User deactivated."
                              : "User activated.",
                          ),
                        onError: (error) => toast.error(errorMessage(error)),
                      },
                    )
                  }
                  variant="secondary"
                >
                  {user.isActive ? "Deactivate" : "Activate"}
                </Button>
                {confirmDeleteId === user.id ? (
                  <>
                    <Button
                      disabled={deleteUser.isPending}
                      onClick={() =>
                        deleteUser.mutate(user.id, {
                          onSuccess: () => {
                            toast.success("User deleted.");
                            setConfirmDeleteId(null);
                          },
                          onError: (error) => toast.error(errorMessage(error)),
                        })
                      }
                      variant="secondary"
                    >
                      Confirm delete
                    </Button>
                    <Button
                      onClick={() => setConfirmDeleteId(null)}
                      variant="quiet"
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button
                    disabled={isSelf}
                    onClick={() => setConfirmDeleteId(user.id)}
                    variant="quiet"
                  >
                    Delete
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {pagination.totalPages > 1 && (
        <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Button
            disabled={page <= 1 || usersQuery.isFetching}
            onClick={() => setPage((current) => current - 1)}
            variant="secondary"
          >
            Previous
          </Button>
          <p className="text-sm text-foreground-secondary">
            Page {page} of {pagination.totalPages}
          </p>
          <Button
            disabled={page >= pagination.totalPages || usersQuery.isFetching}
            onClick={() => setPage((current) => current + 1)}
            variant="secondary"
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
