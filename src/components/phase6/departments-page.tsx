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
import {
  useCreateDepartment,
  useDeleteDepartment,
  useDepartments,
  useUpdateDepartment,
} from "@/hooks/use-phase6";
import { useAuth } from "@/providers/auth-provider";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { Department } from "@/types/phase6";

export function DepartmentsPage() {
  const { user } = useAuth();
  const [editing, setEditing] = useState<Department | null>(null);
  const [deleting, setDeleting] = useState<Department | null>(null);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const query = useDepartments();
  const create = useCreateDepartment();
  const update = useUpdateDepartment();
  const remove = useDeleteDepartment();

  const openCreate = () => {
    setName("");
    setCreating(true);
  };

  const openEdit = (department: Department) => {
    setName(department.name);
    setEditing(department);
  };

  const submit = async () => {
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, name });
        toast.success("Department updated.");
        setEditing(null);
      } else {
        await create.mutateAsync(name);
        toast.success("Department created.");
        setCreating(false);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save the department.",
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Department deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete the department.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["ADMIN", "MANAGER"]}>
      <DashboardShell
        title="Departments"
        roleLabel={user?.role === "MANAGER" ? "Manager" : "Administrator"}
        navigation={getDashboardNavigation(
          user?.role === "MANAGER" ? "MANAGER" : "ADMIN",
        )}
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
              Departments
            </h1>
            {user?.role === "ADMIN" ? (
              <Button onClick={openCreate}>Add department</Button>
            ) : null}
          </div>
          <div className="mt-6 rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading departments..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load departments"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            ) : (query.data?.data ?? []).length === 0 ? (
              <EmptyState
                title="No departments"
                description="No departments are configured."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    {user?.role === "ADMIN" ? (
                      <TableHead className="text-right">Actions</TableHead>
                    ) : null}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(query.data?.data ?? []).map((department) => (
                    <TableRow key={department.id}>
                      <TableCell>{department.name}</TableCell>
                      {user?.role === "ADMIN" ? (
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(department)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleting(department)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      ) : null}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>

        <EditDialog
          open={creating || editing !== null}
          onOpenChange={(open) => {
            if (!open) {
              setCreating(false);
              setEditing(null);
            }
          }}
          title={editing ? "Edit department" : "Add department"}
          pending={create.isPending || update.isPending}
          onSubmit={() => void submit()}
        >
          <label className="grid gap-1 text-sm" htmlFor="department-name">
            Department name
            <Input
              id="department-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
        </EditDialog>

        <DeleteConfirmationDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          recordName={deleting?.name ?? "department"}
          onConfirm={() => void confirmDelete()}
          pending={remove.isPending}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
