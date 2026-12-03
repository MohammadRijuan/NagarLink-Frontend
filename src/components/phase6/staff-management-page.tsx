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
import { FoundationDialog } from "@/components/ui/dialog";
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
  useAssignStaffCategories,
  useCategories,
  useDeleteStaff,
  useRemoveStaffCategory,
  useStaff,
  useStaffCategories,
} from "@/hooks/use-phase6";
import { useAuth } from "@/providers/auth-provider";
import { getDashboardNavigation } from "@/routes/dashboard";
import type { StaffRecord } from "@/types/phase6";

function StaffCategoryEditor({
  staff,
  onClose,
  canManage,
}: {
  staff: StaffRecord;
  onClose: () => void;
  canManage: boolean;
}) {
  const assigned = useStaffCategories(staff.id);
  const categories = useCategories();
  const assign = useAssignStaffCategories();
  const remove = useRemoveStaffCategory();
  const [selected, setSelected] = useState<string[]>([]);

  const submit = async () => {
    if (selected.length === 0) {
      toast.error("Select at least one category.");
      return;
    }
    try {
      await assign.mutateAsync({ staffId: staff.id, categoryIds: selected });
      toast.success("Staff categories updated.");
      setSelected([]);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not assign staff categories.",
      );
    }
  };

  return (
    <EditDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`Manage categories — ${staff.name}`}
      pending={assign.isPending}
      onSubmit={canManage ? () => void submit() : undefined}
      submitLabel="Assign selected"
    >
      <div>
        {assigned.isLoading ? (
          <LoadingState label="Loading assigned categories..." />
        ) : assigned.isError ? (
          <ErrorState
            title="Could not load categories"
            description={
              assigned.error instanceof Error
                ? assigned.error.message
                : undefined
            }
            onRetry={() => void assigned.refetch()}
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            {(assigned.data?.data ?? []).map((category) => (
              <span
                key={category.id}
                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs"
              >
                {category.name}
                <button
                  type="button"
                  className="text-destructive"
                  disabled={!canManage || remove.isPending}
                  onClick={async () => {
                    try {
                      await remove.mutateAsync({
                        staffId: staff.id,
                        categoryId: category.id,
                      });
                      toast.success("Category removed.");
                    } catch (error) {
                      toast.error(
                        error instanceof Error
                          ? error.message
                          : "Could not remove the category.",
                      );
                    }
                  }}
                  aria-label={`Remove ${category.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="mt-5">
          <p className="mb-2 text-sm font-medium">
            Select categories to assign
          </p>
          {categories.isLoading ? (
            <LoadingState label="Loading categories..." />
          ) : categories.isError ? (
            <ErrorState
              title="Could not load categories"
              onRetry={() => void categories.refetch()}
            />
          ) : (
            <div className="grid max-h-48 gap-2 overflow-y-auto">
              {(categories.data?.data ?? []).map((category) => (
                <label
                  key={category.id}
                  className="flex items-center gap-2 text-sm"
                >
                  <input
                    type="checkbox"
                    disabled={!canManage}
                    checked={selected.includes(category.id)}
                    onChange={(event) => {
                      setSelected((current) =>
                        event.target.checked
                          ? [...current, category.id]
                          : current.filter((id) => id !== category.id),
                      );
                    }}
                  />
                  {category.name}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </EditDialog>
  );
}

export function StaffManagementPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriesStaff, setCategoriesStaff] = useState<StaffRecord | null>(
    null,
  );
  const [viewingStaff, setViewingStaff] = useState<StaffRecord | null>(null);
  const [deleting, setDeleting] = useState<StaffRecord | null>(null);
  const query = useStaff({
    page,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
    searchTerm: searchTerm.trim() || undefined,
  });
  const remove = useDeleteStaff();

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success("Staff record deleted.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete the staff record.",
      );
    }
  };

  return (
    <AuthGuard allowedRoles={["ADMIN", "MANAGER"]}>
      <DashboardShell
        title="Staff"
        roleLabel={user?.role === "MANAGER" ? "Manager" : "Administrator"}
        navigation={getDashboardNavigation(
          user?.role === "MANAGER" ? "MANAGER" : "ADMIN",
        )}
      >
        <div className="mx-auto max-w-6xl">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            Staff management
          </h1>
          <div className="mt-6">
            <Input
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              placeholder="Search staff"
              aria-label="Search staff"
            />
          </div>
          <div className="mt-4 rounded-lg border border-border bg-surface">
            {query.isLoading ? (
              <LoadingState label="Loading staff..." />
            ) : query.isError ? (
              <ErrorState
                title="Could not load staff"
                description={
                  query.error instanceof Error ? query.error.message : undefined
                }
                onRetry={() => void query.refetch()}
              />
            ) : (query.data?.data ?? []).length === 0 ? (
              <EmptyState
                title="No staff"
                description="No staff records match the current search."
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Division</TableHead>
                      <TableHead>City / district</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(query.data?.data ?? []).map((staff) => (
                      <TableRow key={staff.id}>
                        <TableCell>
                          <button
                            type="button"
                            className="text-left font-medium text-primary hover:underline"
                            onClick={() => setViewingStaff(staff)}
                          >
                            {staff.name}
                          </button>
                        </TableCell>
                        <TableCell>{staff.email}</TableCell>
                        <TableCell>
                          {staff.division || "Not provided"}
                        </TableCell>
                        <TableCell>
                          {staff.district || "Not provided"}
                        </TableCell>
                        <TableCell>{staff.phone ?? "Not provided"}</TableCell>
                        <TableCell>
                          <Badge>
                            {staff.isActive === false ? "Inactive" : "Active"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setCategoriesStaff(staff)}
                            >
                              Categories
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleting(staff)}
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

        {categoriesStaff ? (
          <StaffCategoryEditor
            staff={categoriesStaff}
            onClose={() => setCategoriesStaff(null)}
            canManage={user?.role === "ADMIN"}
          />
        ) : null}

        <FoundationDialog
          open={viewingStaff !== null}
          onOpenChange={(open) => {
            if (!open) setViewingStaff(null);
          }}
          title={viewingStaff?.name ?? "Staff details"}
          description="Staff profile and assigned service categories"
          className="max-w-2xl"
        >
          {viewingStaff ? (
            <dl className="grid gap-4 sm:grid-cols-2">
              <StaffDetail label="Email" value={viewingStaff.email} />
              <StaffDetail label="Phone" value={viewingStaff.phone} />
              <StaffDetail label="Division" value={viewingStaff.division} />
              <StaffDetail
                label="City / district"
                value={viewingStaff.district}
              />
              <StaffDetail label="Address" value={viewingStaff.address} />
              <StaffDetail
                label="Postal code"
                value={viewingStaff.postalCode}
              />
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Assigned categories
                </dt>
                <dd className="mt-1 text-sm">
                  {(viewingStaff.staffCategories ?? [])
                    .map(({ category }) => category.name)
                    .join(", ") || "No categories assigned"}
                </dd>
              </div>
            </dl>
          ) : null}
        </FoundationDialog>

        <DeleteConfirmationDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          recordName={deleting?.name ?? "staff"}
          onConfirm={() => void confirmDelete()}
          pending={remove.isPending}
        />
      </DashboardShell>
    </AuthGuard>
  );
}

function StaffDetail({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm">{value || "Not provided"}</dd>
    </div>
  );
}
