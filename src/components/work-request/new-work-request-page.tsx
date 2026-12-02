"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ApiClientError } from "@/api/client";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ErrorState } from "@/components/shared/error-state";
import { FormField } from "@/components/shared/form-field";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDepartments } from "@/hooks/use-department";
import { useCreateWorkRequest } from "@/hooks/use-work-request";
import { citizenRoutes } from "@/routes/citizen";
import {
  getDashboardNavigation,
  getDashboardRoleConfig,
} from "@/routes/dashboard";
import { createWorkRequestSchema } from "@/validations/work-request";

export function NewWorkRequestPage() {
  const router = useRouter();
  const roleConfig = getDashboardRoleConfig("CITIZEN");
  const departments = useDepartments();
  const mutation = useCreateWorkRequest();
  const [serverError, setServerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      division: "",
      city: "",
      address: "",
      postalCode: "",
      phone: "",
      departmentId: "",
    },
    onSubmit: async ({ value }) => {
      setServerError("");
      setFieldErrors({});
      const parsed = createWorkRequestSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(
          parsed.error.issues[0]?.message ?? "Check the form values.",
        );
        return;
      }

      try {
        const result = await mutation.mutateAsync(parsed.data);
        toast.success("Work request submitted.");
        router.push(citizenRoutes.workRequestDetail(result.data.id));
      } catch (error) {
        if (error instanceof ApiClientError) {
          const details = error.details;
          if (typeof details === "object" && details !== null) {
            const nextErrors: Record<string, string> = {};
            for (const [key, value] of Object.entries(details)) {
              nextErrors[key] = Array.isArray(value)
                ? (value[0] ?? "")
                : typeof value === "string"
                  ? value
                  : "";
            }
            setFieldErrors(nextErrors);
          }
        }
        const message =
          error instanceof Error
            ? error.message
            : "Could not submit the work request.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  return (
    <AuthGuard allowedRoles={["CITIZEN"]}>
      <DashboardShell
        title="New work request"
        roleLabel={roleConfig.roleLabel}
        navigation={getDashboardNavigation("CITIZEN")}
      >
        <div className="mx-auto max-w-3xl">
          <Link
            href={citizenRoutes.workRequests}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to work requests
          </Link>

          <section className="mt-6 rounded-lg border border-border bg-surface p-5 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              Citizen workspace
            </p>
            <h1 className="mt-2 font-heading text-2xl font-semibold text-foreground">
              Submit a work request
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Choose a department and provide accurate location and contact
              details.
            </p>

            {serverError ? (
              <p
                className="mt-5 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                role="alert"
              >
                {serverError}
              </p>
            ) : null}

            {departments.isLoading ? (
              <div className="mt-6">
                <LoadingState label="Loading departments..." />
              </div>
            ) : departments.isError ? (
              <div className="mt-6">
                <ErrorState
                  title="Could not load departments"
                  description={
                    departments.error instanceof Error
                      ? departments.error.message
                      : "Department discovery is unavailable."
                  }
                  onRetry={() => void departments.refetch()}
                />
              </div>
            ) : (
              <form
                className="mt-6 grid gap-4 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void form.handleSubmit();
                }}
              >
                <form.Field name="title">
                  {(field) => (
                    <FormField
                      className="sm:col-span-2"
                      label="Title"
                      htmlFor="work-request-title"
                      error={fieldErrors.title}
                    >
                      <Input
                        id="work-request-title"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="departmentId">
                  {(field) => (
                    <FormField
                      className="sm:col-span-2"
                      label="Department"
                      htmlFor="work-request-department"
                      error={fieldErrors.departmentId}
                    >
                      <select
                        id="work-request-department"
                        className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      >
                        <option value="">Select a department</option>
                        {(departments.data?.data ?? []).map((department) => (
                          <option key={department.id} value={department.id}>
                            {department.name}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="description">
                  {(field) => (
                    <FormField
                      className="sm:col-span-2"
                      label="Description"
                      htmlFor="work-request-description"
                      error={fieldErrors.description}
                    >
                      <Textarea
                        id="work-request-description"
                        rows={5}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="division">
                  {(field) => (
                    <FormField
                      label="Division"
                      htmlFor="work-request-division"
                      error={fieldErrors.division}
                    >
                      <Input
                        id="work-request-division"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="city">
                  {(field) => (
                    <FormField
                      label="City"
                      htmlFor="work-request-city"
                      error={fieldErrors.city}
                    >
                      <Input
                        id="work-request-city"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="address">
                  {(field) => (
                    <FormField
                      className="sm:col-span-2"
                      label="Address"
                      htmlFor="work-request-address"
                      error={fieldErrors.address}
                    >
                      <Textarea
                        id="work-request-address"
                        rows={3}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="postalCode">
                  {(field) => (
                    <FormField
                      label="Postal code"
                      htmlFor="work-request-postal-code"
                      error={fieldErrors.postalCode}
                    >
                      <Input
                        id="work-request-postal-code"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="phone">
                  {(field) => (
                    <FormField
                      label="Phone"
                      htmlFor="work-request-phone"
                      error={fieldErrors.phone}
                    >
                      <Input
                        id="work-request-phone"
                        type="tel"
                        autoComplete="tel"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                    </FormField>
                  )}
                </form.Field>

                <div className="sm:col-span-2 flex justify-end">
                  <Button type="submit" disabled={mutation.isPending}>
                    {mutation.isPending
                      ? "Submitting..."
                      : "Submit work request"}
                  </Button>
                </div>
              </form>
            )}
          </section>
        </div>
      </DashboardShell>
    </AuthGuard>
  );
}
