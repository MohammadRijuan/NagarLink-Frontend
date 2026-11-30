"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useDepartments } from "@/features/departments/hooks/use-departments";
import { ApiError } from "@/lib/api/errors";
import { useCreateWorkRequest } from "../hooks/use-work-requests";
import { createWorkRequestSchema } from "../schemas/work-request-schema";

function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "The request could not be submitted. Please try again.";
}

export function CreateRequestForm() {
  const departmentsQuery = useDepartments();
  const createRequest = useCreateWorkRequest();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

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
    validators: { onSubmit: createWorkRequestSchema },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        const created = await createRequest.mutateAsync(value);
        toast.success("Request submitted.");
        router.push(`/citizen/requests/view?id=${created.id}`);
      } catch (error) {
        setServerError(errorMessage(error));
        toast.error(errorMessage(error));
      }
    },
  });

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="title">
        {(field) => (
          <FormField id="title" label="Title">
            <Input
              id="title"
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              required
              value={field.state.value}
            />
          </FormField>
        )}
      </form.Field>

      <form.Field name="description">
        {(field) => (
          <FormField id="description" label="Describe the issue">
            <textarea
              className="min-h-32 w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary"
              id="description"
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              required
              value={field.state.value}
            />
          </FormField>
        )}
      </form.Field>

      <form.Field name="departmentId">
        {(field) => (
          <FormField id="departmentId" label="Department">
            <select
              className="flex min-h-11 w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:border-primary"
              id="departmentId"
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              required
              value={field.state.value}
            >
              <option value="">Select a department</option>
              {departmentsQuery.data?.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
            {departmentsQuery.isPending && (
              <p className="mt-1 text-xs text-foreground-secondary">
                Loading departments…
              </p>
            )}
          </FormField>
        )}
      </form.Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <form.Field name="division">
          {(field) => (
            <FormField id="division" label="Division">
              <Input
                id="division"
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                required
                value={field.state.value}
              />
            </FormField>
          )}
        </form.Field>
        <form.Field name="city">
          {(field) => (
            <FormField id="city" label="City">
              <Input
                id="city"
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                required
                value={field.state.value}
              />
            </FormField>
          )}
        </form.Field>
      </div>

      <form.Field name="address">
        {(field) => (
          <FormField id="address" label="Address">
            <Input
              id="address"
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              required
              value={field.state.value}
            />
          </FormField>
        )}
      </form.Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <form.Field name="postalCode">
          {(field) => (
            <FormField id="postalCode" label="Postal code">
              <Input
                id="postalCode"
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                required
                value={field.state.value}
              />
            </FormField>
          )}
        </form.Field>
        <form.Field name="phone">
          {(field) => (
            <FormField id="phone" label="Contact phone">
              <Input
                id="phone"
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                required
                type="tel"
                value={field.state.value}
              />
            </FormField>
          )}
        </form.Field>
      </div>

      {serverError && <p className="text-sm text-danger">{serverError}</p>}

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button
            disabled={isSubmitting || createRequest.isPending}
            type="submit"
          >
            {isSubmitting || createRequest.isPending
              ? "Submitting…"
              : "Submit request"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
