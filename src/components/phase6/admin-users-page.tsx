"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DeleteConfirmationDialog } from "@/components/shared/delete-confirmation-dialog";
import { EditDialog } from "@/components/shared/edit-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDeleteUser, useUpdateUser, useUsers } from "@/hooks/use-phase6";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { UserRecord } from "@/types/phase6";

export function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [editing, setEditing] = useState<UserRecord | null>(null);
  const [deleting, setDeleting] = useState<UserRecord | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editRole, setEditRole] = useState<UserRecord["role"]>("CITIZEN");
  const [editActive, setEditActive] = useState(true);
  const query = useUsers({
    page,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
    searchTerm: searchTerm.trim() || undefined,
  });
  const update = useUpdateUser();
  const remove = useDeleteUser();

  const openEdit = (user: UserRecord) => {
    setEditing(user);
    setEditName(user.name);
    setEditPhone(user.phone ?? "");
    setEditRole(user.role);
    setEditActive(user.isActive ?? true);
  };

  const submitEdit = async () => {
    if (!editing) return;
    try {
      await update.mutateAsync({
        id: editing.id,
        payload: {
          name: editName,
          phone: editPhone,
          role: editRole,
          isActive: editActive,
        },
      });
      toast.success("User updated.");
      setEditing(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update the user.",
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("User deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete the user.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <DashboardShell
        title="Users"
        roleLabel="Administrator"
        navigation={getDashboardNavigation("ADMIN")}
      >
        <div className="mx-auto max-w-6xl">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            User management
          </h1>
          <div className="mt-6">
            <Input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              placeholder="Search users"
              aria-label="Search users"
            />
          </div>
          <div className="mt-4 rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading users..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load users"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            ) : (query.data?.data ?? []).length === 0 ? (
              <EmptyState
                title="No users"
                description="No users match the current search."
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(query.data?.data ?? []).map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge>{user.role}</Badge>
                        </TableCell>
                        <TableCell>
                          {user.isActive === false ? "Inactive" : "Active"}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(user)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleting(user)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>

        <EditDialog
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          title="Edit user"
          pending={update.isPending}
          onSubmit={() => void submitEdit()}
        >
          <div className="grid gap-4">
            <label className="grid gap-1 text-sm" htmlFor="edit-user-name">
              Name
              <Input
                id="edit-user-name"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm" htmlFor="edit-user-phone">
              Phone
              <Input
                id="edit-user-phone"
                value={editPhone}
                onChange={(event) => setEditPhone(event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm" htmlFor="edit-user-role">
              Role
              <select
                id="edit-user-role"
                className="h-10 rounded-md border border-border bg-surface px-3"
                value={editRole}
                onChange={(event) =>
                  setEditRole(event.target.value as UserRecord["role"])
                }
              >
                <option value="CITIZEN">Citizen</option>
                <option value="STAFF">Staff</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editActive}
                onChange={(event) => setEditActive(event.target.checked)}
              />
              Active account
            </label>
          </div>
        </EditDialog>

        <DeleteConfirmationDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          recordName={deleting?.name ?? "user"}
          onConfirm={() => void confirmDelete()}
          pending={remove.isPending}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
