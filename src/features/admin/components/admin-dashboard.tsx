"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { StatusBarChart } from "@/components/ui/status-bar-chart";
import {
  useCreateCategory,
  useCreateDepartment,
  useDeleteCategory,
  useDeleteDepartment,
  useDepartments,
  useUpdateCategory,
  useUpdateDepartment,
} from "@/features/departments/hooks/use-departments";
import { ApiError } from "@/lib/api/errors";
import { useAllStaff, useAssignStaffCategories } from "../hooks/use-staff";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Something went wrong. Please try again.";
}

function DepartmentPanel() {
  const departmentsQuery = useDepartments();
  const createDepartment = useCreateDepartment();
  const updateDepartment = useUpdateDepartment();
  const deleteDepartment = useDeleteDepartment();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [newDepartmentName, setNewDepartmentName] = useState("");
  const [categoryDrafts, setCategoryDrafts] = useState<Record<string, string>>(
    {},
  );
  const [editingDepartmentId, setEditingDepartmentId] = useState<string | null>(
    null,
  );
  const [departmentDraft, setDepartmentDraft] = useState("");
  const [confirmDeleteDepartmentId, setConfirmDeleteDepartmentId] = useState<
    string | null
  >(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  );
  const [categoryEditDraft, setCategoryEditDraft] = useState("");
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState<
    string | null
  >(null);

  return (
    <section className="space-y-5 border border-border bg-surface p-5 sm:p-6">
      <div>
        <h2 className="font-display text-2xl tracking-tight text-foreground">
          Departments &amp; categories
        </h2>
        <p className="mt-1 text-sm text-foreground-secondary">
          Citizens choose a department when creating a request. Staff are
          matched to requests through categories.
        </p>
      </div>

      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          const name = newDepartmentName.trim();
          if (!name) return;
          createDepartment.mutate(name, {
            onSuccess: () => {
              setNewDepartmentName("");
              toast.success("Department created.");
            },
            onError: (error) => toast.error(errorMessage(error)),
          });
        }}
      >
        <div className="flex-1">
          <FormField id="new-department" label="New department name">
            <Input
              id="new-department"
              onChange={(event) => setNewDepartmentName(event.target.value)}
              placeholder="e.g. Roads and Infrastructure"
              value={newDepartmentName}
            />
          </FormField>
        </div>
        <Button disabled={createDepartment.isPending} type="submit">
          {createDepartment.isPending ? "Adding…" : "Add department"}
        </Button>
      </form>

      {departmentsQuery.isPending && (
        <p className="text-sm text-foreground-secondary">
          Loading departments…
        </p>
      )}
      {departmentsQuery.isError && (
        <p className="text-sm text-danger">
          {errorMessage(departmentsQuery.error)}
        </p>
      )}

      <ul className="space-y-4">
        {departmentsQuery.data?.map((department) => (
          <li className="border border-border p-4" key={department.id}>
            {editingDepartmentId === department.id ? (
              <form
                className="flex flex-wrap gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const name = departmentDraft.trim();
                  if (!name) return;
                  updateDepartment.mutate(
                    { id: department.id, name },
                    {
                      onSuccess: () => {
                        setEditingDepartmentId(null);
                        toast.success("Department renamed.");
                      },
                      onError: (error) => toast.error(errorMessage(error)),
                    },
                  );
                }}
              >
                <Input
                  aria-label="Department name"
                  onChange={(event) => setDepartmentDraft(event.target.value)}
                  value={departmentDraft}
                />
                <Button disabled={updateDepartment.isPending} type="submit">
                  Save
                </Button>
                <Button
                  onClick={() => setEditingDepartmentId(null)}
                  type="button"
                  variant="quiet"
                >
                  Cancel
                </Button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold text-foreground">
                  {department.name}
                </p>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      setEditingDepartmentId(department.id);
                      setDepartmentDraft(department.name);
                    }}
                    variant="quiet"
                  >
                    Rename
                  </Button>
                  {confirmDeleteDepartmentId === department.id ? (
                    <>
                      <Button
                        disabled={deleteDepartment.isPending}
                        onClick={() =>
                          deleteDepartment.mutate(department.id, {
                            onSuccess: () => {
                              toast.success("Department deleted.");
                              setConfirmDeleteDepartmentId(null);
                            },
                            onError: (error) =>
                              toast.error(errorMessage(error)),
                          })
                        }
                        variant="secondary"
                      >
                        Confirm delete
                      </Button>
                      <Button
                        onClick={() => setConfirmDeleteDepartmentId(null)}
                        variant="quiet"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() =>
                        setConfirmDeleteDepartmentId(department.id)
                      }
                      variant="quiet"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            )}
            <ul className="mt-2 flex flex-wrap gap-2">
              {department.categories.map((category) =>
                editingCategoryId === category.id ? (
                  <li key={category.id}>
                    <form
                      className="flex gap-1"
                      onSubmit={(event) => {
                        event.preventDefault();
                        const name = categoryEditDraft.trim();
                        if (!name) return;
                        updateCategory.mutate(
                          {
                            id: category.id,
                            name,
                            departmentId: department.id,
                          },
                          {
                            onSuccess: () => {
                              setEditingCategoryId(null);
                              toast.success("Category renamed.");
                            },
                            onError: (error) =>
                              toast.error(errorMessage(error)),
                          },
                        );
                      }}
                    >
                      <Input
                        aria-label="Category name"
                        className="h-9 py-1"
                        onChange={(event) =>
                          setCategoryEditDraft(event.target.value)
                        }
                        value={categoryEditDraft}
                      />
                      <Button
                        className="h-9 px-2 py-1 text-xs"
                        disabled={updateCategory.isPending}
                        type="submit"
                      >
                        Save
                      </Button>
                      <Button
                        className="h-9 px-2 py-1 text-xs"
                        onClick={() => setEditingCategoryId(null)}
                        type="button"
                        variant="quiet"
                      >
                        Cancel
                      </Button>
                    </form>
                  </li>
                ) : (
                  <li
                    className="flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary"
                    key={category.id}
                  >
                    {category.name}
                    <button
                      className="ml-1 text-primary/70 hover:text-primary"
                      onClick={() => {
                        setEditingCategoryId(category.id);
                        setCategoryEditDraft(category.name);
                      }}
                      type="button"
                    >
                      Edit
                    </button>
                    {confirmDeleteCategoryId === category.id ? (
                      <>
                        <button
                          className="text-danger"
                          disabled={deleteCategory.isPending}
                          onClick={() =>
                            deleteCategory.mutate(category.id, {
                              onSuccess: () => {
                                toast.success("Category deleted.");
                                setConfirmDeleteCategoryId(null);
                              },
                              onError: (error) =>
                                toast.error(errorMessage(error)),
                            })
                          }
                          type="button"
                        >
                          Confirm
                        </button>
                        <button
                          className="text-primary/70"
                          onClick={() => setConfirmDeleteCategoryId(null)}
                          type="button"
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <button
                        className="text-primary/70 hover:text-primary"
                        onClick={() => setConfirmDeleteCategoryId(category.id)}
                        type="button"
                      >
                        Delete
                      </button>
                    )}
                  </li>
                ),
              )}
              {department.categories.length === 0 && (
                <li className="text-xs text-foreground-secondary">
                  No categories yet
                </li>
              )}
            </ul>
            <form
              className="mt-3 flex flex-col gap-2 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                const name = (categoryDrafts[department.id] ?? "").trim();
                if (!name) return;
                createCategory.mutate(
                  { name, departmentId: department.id },
                  {
                    onSuccess: () => {
                      setCategoryDrafts((current) => ({
                        ...current,
                        [department.id]: "",
                      }));
                      toast.success("Category added.");
                    },
                    onError: (error) => toast.error(errorMessage(error)),
                  },
                );
              }}
            >
              <Input
                aria-label={`New category for ${department.name}`}
                onChange={(event) =>
                  setCategoryDrafts((current) => ({
                    ...current,
                    [department.id]: event.target.value,
                  }))
                }
                placeholder="New category, e.g. Plumbing"
                value={categoryDrafts[department.id] ?? ""}
              />
              <Button
                disabled={createCategory.isPending}
                type="submit"
                variant="secondary"
              >
                Add category
              </Button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StaffCategoryPanel() {
  const staffQuery = useAllStaff();
  const departmentsQuery = useDepartments();
  const assignCategories = useAssignStaffCategories();
  const [selections, setSelections] = useState<Record<string, Set<string>>>({});

  function toggleCategory(staffId: string, categoryId: string) {
    setSelections((current) => {
      const existing = new Set(current[staffId]);
      if (existing.has(categoryId)) {
        existing.delete(categoryId);
      } else {
        existing.add(categoryId);
      }
      return { ...current, [staffId]: existing };
    });
  }

  const allCategories = (departmentsQuery.data ?? []).flatMap((department) =>
    department.categories.map((category) => ({
      ...category,
      departmentName: department.name,
    })),
  );

  return (
    <section className="space-y-5 border border-border bg-surface p-5 sm:p-6">
      <div>
        <h2 className="font-display text-2xl tracking-tight text-foreground">
          Staff categories
        </h2>
        <p className="mt-1 text-sm text-foreground-secondary">
          Assign each staff member to the service categories they can be invited
          for.
        </p>
      </div>

      {staffQuery.isPending && (
        <p className="text-sm text-foreground-secondary">Loading staff…</p>
      )}
      {staffQuery.isError && (
        <p className="text-sm text-danger">{errorMessage(staffQuery.error)}</p>
      )}
      {staffQuery.isSuccess && staffQuery.data.length === 0 && (
        <p className="text-sm text-foreground-secondary">
          No staff accounts yet. Staff become eligible once a registered user is
          approved as staff.
        </p>
      )}

      <ul className="space-y-4">
        {staffQuery.data?.map((staff) => {
          const currentIds = new Set(
            staff.staffCategories.map((item) => item.category.id),
          );
          const selected = selections[staff.id] ?? currentIds;

          return (
            <li className="border border-border p-4" key={staff.id}>
              <p className="font-semibold text-foreground">{staff.name}</p>
              <p className="text-sm text-foreground-secondary">{staff.email}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {allCategories.map((category) => {
                  const isSelected = selected.has(category.id);
                  return (
                    <button
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        isSelected
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-surface text-foreground-secondary"
                      }`}
                      key={category.id}
                      onClick={() => toggleCategory(staff.id, category.id)}
                      type="button"
                    >
                      {category.name}{" "}
                      <span className="opacity-70">
                        ({category.departmentName})
                      </span>
                    </button>
                  );
                })}
                {allCategories.length === 0 && (
                  <p className="text-xs text-foreground-secondary">
                    Create categories above first.
                  </p>
                )}
              </div>
              <Button
                className="mt-3"
                disabled={assignCategories.isPending || selected.size === 0}
                onClick={() =>
                  assignCategories.mutate(
                    {
                      staffId: staff.id,
                      categoryIds: Array.from(selected),
                    },
                    {
                      onSuccess: () => toast.success("Categories updated."),
                      onError: (error) => toast.error(errorMessage(error)),
                    },
                  )
                }
                type="button"
                variant="secondary"
              >
                Save categories
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function CategoriesChart() {
  const departmentsQuery = useDepartments();
  const data = (departmentsQuery.data ?? []).map((department) => ({
    label: department.name,
    count: department.categories.length,
  }));

  return (
    <section className="border border-border bg-surface p-5 sm:p-6">
      <h2 className="font-display text-2xl tracking-tight text-foreground">
        Categories per department
      </h2>
      <div className="mt-4">
        <StatusBarChart data={data} />
      </div>
    </section>
  );
}

export function AdminDashboard() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="admin-heading">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Administrator workspace
        </p>
        <h1
          className="mt-3 font-display text-4xl tracking-tight text-foreground sm:text-5xl"
          id="admin-heading"
        >
          Platform setup
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-foreground-secondary">
          Manage the departments, categories and staff assignments that power
          the citizen, manager and staff workflows.
        </p>
      </section>
      <CategoriesChart />
      <DepartmentPanel />
      <StaffCategoryPanel />
    </div>
  );
}
