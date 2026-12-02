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
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useDepartments,
  useUpdateCategory,
} from "@/hooks/use-phase6";
import { useAuth } from "@/providers/auth-provider";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { Category } from "@/types/phase6";

export function CategoriesPage() {
  const { user } = useAuth();
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const query = useCategories();
  const departments = useDepartments();
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const remove = useDeleteCategory();

  const openCreate = () => {
    setName("");
    setDepartmentId("");
    setCreating(true);
  };

  const openEdit = (category: Category) => {
    setName(category.name);
    setDepartmentId(category.departmentId ?? category.department?.id ?? "");
    setEditing(category);
  };

  const submit = async () => {
    if (!departmentId || !name.trim()) {
      toast.error("Category name and department are required.");
      return;
    }
    try {
      if (editing) {
        await update.mutateAsync({
          id: editing.id,
          payload: { name: name.trim(), departmentId },
        });
        toast.success("Category updated.");
        setEditing(null);
      } else {
        await create.mutateAsync({ name: name.trim(), departmentId });
        toast.success("Category created.");
        setCreating(false);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save the category.",
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Category deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete the category.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["ADMIN", "MANAGER"]}>
      <DashboardShell
        title="Categories"
        roleLabel={user?.role === "MANAGER" ? "Manager" : "Administrator"}
        navigation={getDashboardNavigation(
          user?.role === "MANAGER" ? "MANAGER" : "ADMIN",
        )}
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
              Categories
            </h1>
            {user?.role === "ADMIN" ? (
              <Button onClick={openCreate}>Add category</Button>
            ) : null}
          </div>
          <div className="mt-6 rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading categories..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load categories"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            ) : (query.data?.data ?? []).length === 0 ? (
              <EmptyState
                title="No categories"
                description="No categories are configured."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Department</TableHead>
                    {user?.role === "ADMIN" ? (
                      <TableHead className="text-right">Actions</TableHead>
                    ) : null}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(query.data?.data ?? []).map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>{category.name}</TableCell>
                      <TableCell>
                        {category.department?.name ??
                          departments.data?.data?.find(
                            (department) =>
                              department.id ===
                              (category.departmentId ??
                                category.department?.id),
                          )?.name ??
                          "Not provided"}
                      </TableCell>
                      {user?.role === "ADMIN" ? (
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(category)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleting(category)}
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
          title={editing ? "Edit category" : "Add category"}
          pending={create.isPending || update.isPending}
          onSubmit={() => void submit()}
        >
          <div className="grid gap-4">
            <label className="grid gap-1 text-sm" htmlFor="category-name">
              Category name
              <Input
                id="category-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm" htmlFor="category-department">
              Department
              <select
                id="category-department"
                className="h-10 rounded-md border border-border bg-surface px-3"
                value={departmentId}
                onChange={(event) => setDepartmentId(event.target.value)}
              >
                <option value="">Select department</option>
                {(departments.data?.data ?? []).map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </EditDialog>

        <DeleteConfirmationDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          recordName={deleting?.name ?? "category"}
          onConfirm={() => void confirmDelete()}
          pending={remove.isPending}
        />
      </DashboardShell>
    </AuthGuard>
  );
}
